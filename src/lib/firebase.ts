import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY ?? '').trim();

export const firebaseConfig = {
  ...appletConfig,
  apiKey,
};

export const isCloudSyncConfigured = apiKey.length > 0;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, appletConfig.firestoreDatabaseId);
export const auth = isCloudSyncConfigured ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();

// Connection Validation (invoked only when user signs in to sync with Firestore)
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[Firebase] Firestore is offline or unreachable; continuing with localStorage persistence.');
    }
    return false;
  }
}

export { signInWithPopup, signOut };
