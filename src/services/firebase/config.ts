import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import Constants from 'expo-constants';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function getFirebaseConfig(): FirebaseConfig {
  const extra = Constants.expoConfig?.extra;

  if (!extra?.firebaseApiKey) {
    throw new Error(
      'Firebase config missing. Set environment variables in app.json extra field.',
    );
  }

  return {
    apiKey: extra.firebaseApiKey,
    authDomain: extra.firebaseAuthDomain,
    projectId: extra.firebaseProjectId,
    storageBucket: extra.firebaseStorageBucket,
    messagingSenderId: extra.firebaseMessagingSenderId,
    appId: extra.firebaseAppId,
  };
}

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

function initializeFirebase(): void {
  if (getApps().length === 0) {
    app = initializeApp(getFirebaseConfig());
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  db = getFirestore(app);
}

initializeFirebase();

export { auth, db };
export default app;
