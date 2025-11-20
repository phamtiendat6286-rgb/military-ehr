// --- src/firebase.js ---
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// В реальном проекте замените на данные из Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "military-ehr.firebaseapp.com",
  projectId: "military-ehr",
  storageBucket: "military-ehr.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);