'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { upsertLocalUser } from './local-data';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (!nextUser) {
        setUserProfile(null);
        setLoading(false);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', nextUser.uid));
        const profile = userDoc.exists() ? userDoc.data() : null;
        setUserProfile(profile);
        if (profile) upsertLocalUser(profile);
      } catch (error) {
        console.error('Failed to load authenticated user profile:', error);
        const localProfile = upsertLocalUser({
          uid: nextUser.uid,
          email: nextUser.email || '',
          name: nextUser.displayName || 'User',
          role: 'member',
        });
        setUserProfile(localProfile);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    try {
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (userDoc.exists()) {
        const profile = userDoc.data();
        setUserProfile(profile);
        upsertLocalUser(profile);
        return profile.role ?? 'member';
      }
    } catch (error) {
      console.error('Failed to fetch signed-in user profile:', error);
    }

    const newProfile = {
      uid: userCredential.user.uid,
      email,
      name: userCredential.user.displayName || 'User',
      role: 'pending',
      phone: '',
      plan: 'basic',
      requestedAt: new Date().toISOString(),
      createdAt: new Date(),
    };

    try {
      await setDoc(doc(db, 'users', userCredential.user.uid), newProfile);
    } catch (error) {
      console.error('Failed to create fallback pending profile:', error);
    }

    upsertLocalUser(newProfile);
    setUserProfile(newProfile);
    return 'pending';
  };

  const signUp = async (email, password, name, phone, plan) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUserProfile = {
      uid: userCredential.user.uid,
      email,
      name,
      role: 'pending',
      phone,
      plan: plan || 'basic',
      membershipEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      requestStatus: 'pending',
      requestedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', userCredential.user.uid), newUserProfile);
    upsertLocalUser(newUserProfile);
    setUserProfile(newUserProfile);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
