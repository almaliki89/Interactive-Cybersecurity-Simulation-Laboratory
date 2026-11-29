import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, db, signInWithPopup, googleProvider, signOut, testConnection } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { useSimulationStore } from '../stores/simulationStore';

interface FirebaseContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isSynced: boolean;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);
  
  const reloadFromStorage = useSimulationStore((s) => s.reloadFromStorage);

  useEffect(() => {
    let snapshotUnsubscribe: Unsubscribe | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (snapshotUnsubscribe) {
        snapshotUnsubscribe();
        snapshotUnsubscribe = null;
      }

      setUser(currentUser);
      setLoading(false);
      
      if (currentUser) {
        snapshotUnsubscribe = await syncUserProgress(currentUser.uid);
      } else {
        setIsSynced(false);
        reloadFromStorage();
      }
    });

    return () => {
      if (snapshotUnsubscribe) {
        snapshotUnsubscribe();
      }
      unsubscribe();
    };
  }, [reloadFromStorage]);

  const syncUserProgress = async (uid: string): Promise<Unsubscribe | null> => {
    try {
      const connected = await testConnection();
      if (!connected) {
        reloadFromStorage();
        setIsSynced(false);
        return null;
      }

      const progressDocRef = doc(db, 'users', uid, 'progress', 'current');
      const docSnap = await getDoc(progressDocRef);
      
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
        await setDoc(progressDocRef, {
          uid,
          completedLessons: state.completedLessons,
          completedChallenges: state.completedChallenges,
          lessonProgress: state.lessonProgress,
          onboardingProgress: state.onboardingProgress,
          activeLessonId: state.activeLessonId,
          updatedAt: new Date().toISOString()
        });
        setIsSynced(true);
      }

      return onSnapshot(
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
      console.warn('[Firebase] Cloud sync failed; falling back to localStorage.', error);
      reloadFromStorage();
      setIsSynced(false);
      return null;
    }
  };

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const logout = async () => {
    await signOut(auth);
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
