import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
export const firebaseConfig = {
    apiKey: "AIzaSyBExnUFIzuj7jhTHtKxIcbsi0eMSfWWmvc",
    authDomain: "glory-fitness-94074.firebaseapp.com",
    projectId: "glory-fitness-94074",
    storageBucket: "glory-fitness-94074.firebasestorage.app",
    messagingSenderId: "956805416130",
    appId: "1:956805416130:web:93e92302013893e6ba675b",
    measurementId: "G-BTFHVVR5GT"
};
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
export { app, auth, db, storage };
