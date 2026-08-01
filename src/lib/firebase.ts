import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey || "AIzaSyBgKCWh9hOTasWii1eYxTgal6NnE44FJIs",
  authDomain: firebaseConfigData.authDomain || "store-adopter-v2.firebaseapp.com",
  projectId: firebaseConfigData.projectId || "store-adopter-v2",
  storageBucket: firebaseConfigData.storageBucket || "store-adopter-v2.firebasestorage.app",
  messagingSenderId: firebaseConfigData.messagingSenderId || "30267128795",
  appId: firebaseConfigData.appId || "1:30267128795:web:b369e4b5873ca1268c05fe"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export default app;
