import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {
  formatFirebaseEnvErrors,
  validateFirebaseEnv,
} from "../../config/firebaseEnv.js";

const envErrors = validateFirebaseEnv({
  mode: import.meta.env.MODE,
  env: import.meta.env,
});

if (envErrors.length > 0) {
  const message = formatFirebaseEnvErrors(envErrors);
  console.error(`[firebase] ${message}`);
  throw new Error(message);
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
