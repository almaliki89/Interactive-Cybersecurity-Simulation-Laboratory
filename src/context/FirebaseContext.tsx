import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { useSimulationStore } from '../stores/simulationStore';

interface FirebaseContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isSynced: boolean;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

type FirebaseModules = {
  auth: import('firebase/auth').Auth | null;
  db: import('firebase/firestore').Firestore;
  onAuthStateChanged: typeof import('firebase/auth').onAuthStateChanged;
  signInWithPopup: typeof import('firebase/auth').signInWithPopup;
  signOut: typeof import('firebase/auth').signOut;
  googleProvider: import('firebase/auth').GoogleAuthProvider;
  testConnection: () => Promise<boolean>;
  doc: typeof import('firebase/firestore').doc;
  getDoc: typeof import('firebase/firestore').getDoc;
  setDoc: typeof import('firebase/firestore').setDoc;
  serverTimestamp: typeof import('firebase/firestore').serverTimestamp;
  onSnapshot: typeof import('firebase/firestore').onSnapshot;
};

let modulesPromise: Promise<FirebaseModules> | null = null;

// Firebase is a large dependency that only matters once cloud sync is in use,
// so it loads in its own chunk instead of the first-paint bundle.
const loadFirebase = (): Promise<FirebaseModules> => {
  modulesPromise ??= Promise.all([import('../lib/firebase'), import('firebase/auth'), import('firebase/firestore')]).then(
    ([fb, authMod, storeMod]) => ({
      auth: fb.auth,
      db: fb.db,
      onAuthStateChanged: authMod.onAuthStateChanged,
      signInWithPopup: authMod.signInWithPopup,
      signOut: authMod.signOut,
      googleProvider: fb.googleProvider,
      testConnection: fb.testConnection,
      doc: storeMod.doc,
      getDoc: storeMod.getDoc,
      setDoc: storeMod.setDoc,
      serverTimestamp: storeMod.serverTimestamp,
      onSnapshot: storeMod.onSnapshot,
    })
  );
  return modulesPromise;
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);

  const reloadFromStorage = useSimulationStore((s) => s.reloadFromStorage);

  useEffect(() => {
    let snapshotUnsubscribe: (() => void) | null = null;
    let authUnsubscribe: (() => void) | null = null;
    let cancelled = false;

    const syncUserProgress = async (fb: FirebaseModules, uid: string): Promise<(() => void) | null> => {
      try {
        const connected = await fb.testConnection();
        if (cancelled) return null;
        if (!connected) {
          reloadFromStorage();
          setIsSynced(false);
          return null;
        }

        const userDocRef = fb.doc(fb.db, 'users', uid);
        const userSnap = await fb.getDoc(userDocRef);
        if (cancelled) return null;
        if (!userSnap.exists()) {
          await fb.setDoc(userDocRef, {
            uid,
            language: useSimulationStore.getState().language,
            createdAt: fb.serverTimestamp(),
            updatedAt: fb.serverTimestamp(),
          });
          if (cancelled) return null;
        }

        const progressDocRef = fb.doc(fb.db, 'users', uid, 'progress', 'current');
        const docSnap = await fb.getDoc(progressDocRef);
        if (cancelled) return null;

        if (docSnap.exists()) {
          const data = docSnap.data();
          useSimulationStore.setState({
            completedLessons: data.completedLessons || [],
            completedChallenges: data.completedChallenges || [],
            lessonProgress: data.lessonProgress || {},
            onboardingProgress: data.onboardingProgress || { firewallInspected: false, policyAltered: false },
            activeLessonId: data.activeLessonId || 'lesson-01-cia-triad',
          });
          setIsSynced(true);
        } else {
          const state = useSimulationStore.getState();
          await fb.setDoc(progressDocRef, {
            uid,
            completedLessons: state.completedLessons,
            completedChallenges: state.completedChallenges,
            lessonProgress: state.lessonProgress,
            onboardingProgress: state.onboardingProgress,
            activeLessonId: state.activeLessonId,
            updatedAt: fb.serverTimestamp(),
          });
          setIsSynced(true);
        }

        if (cancelled) return null;

        return fb.onSnapshot(
          progressDocRef,
          (snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data();
              useSimulationStore.setState({
                completedLessons: data.completedLessons || [],
                completedChallenges: data.completedChallenges || [],
                lessonProgress: data.lessonProgress || {},
                onboardingProgress: data.onboardingProgress || { firewallInspected: false, policyAltered: false },
                activeLessonId: data.activeLessonId || 'lesson-01-cia-triad',
              });
            }
          },
          (error) => {
            console.warn('[Firebase] Snapshot sync unavailable; using localStorage state.', error.message);
            setIsSynced(false);
          }
        );
      } catch (error) {
        if (cancelled) return null;
        console.warn('[Firebase] Cloud sync failed; falling back to localStorage.', error);
        reloadFromStorage();
        setIsSynced(false);
        return null;
      }
    };

    loadFirebase()
      .then((fb) => {
        if (cancelled) return;

        if (!fb.auth) {
          setLoading(false);
          setIsSynced(false);
          reloadFromStorage();
          return;
        }

        authUnsubscribe = fb.onAuthStateChanged(fb.auth, async (currentUser) => {
          if (snapshotUnsubscribe) {
            snapshotUnsubscribe();
            snapshotUnsubscribe = null;
          }

          setUser(currentUser);
          setLoading(false);

          if (currentUser) {
            const unsubscribe = await syncUserProgress(fb, currentUser.uid);
            if (cancelled) {
              unsubscribe?.();
            } else {
              snapshotUnsubscribe = unsubscribe;
            }
          } else {
            setIsSynced(false);
            reloadFromStorage();
          }
        });
      })
      .catch((error) => {
        console.warn('[Firebase] Cloud sync could not start; using localStorage state.', error);
        if (!cancelled) {
          setLoading(false);
          setIsSynced(false);
          reloadFromStorage();
        }
      });

    return () => {
      cancelled = true;
      if (snapshotUnsubscribe) {
        snapshotUnsubscribe();
      }
      authUnsubscribe?.();
    };
  }, [reloadFromStorage]);

  const login = async () => {
    const fb = await loadFirebase();
    if (!fb.auth) {
      console.warn('[Firebase] Cloud sync is disabled: set VITE_FIREBASE_API_KEY to enable sign-in.');
      return;
    }
    try {
      await fb.signInWithPopup(fb.auth, fb.googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const logout = async () => {
    const fb = await loadFirebase();
    if (!fb.auth) return;
    await fb.signOut(fb.auth);
    setIsSynced(false);
    reloadFromStorage();
  };

  return (
    <FirebaseContext.Provider value={{ user, loading, login, logout, isSynced }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
