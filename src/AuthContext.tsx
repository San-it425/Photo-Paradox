import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { UserProfile } from './types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      try {
        setUser(u);
        if (u) {
          const userDocRef = doc(db, 'users', u.uid);
          const snap = await getDoc(userDocRef);
          if (!snap.exists()) {
            const newProfile = {
              displayName: u.displayName || 'Explorer',
              email: u.email || '',
              photoURL: u.photoURL || '',
              createdAt: serverTimestamp(),
            };
            await setDoc(userDocRef, newProfile);
            setProfile({ id: u.uid, ...newProfile } as UserProfile);
          } else {
            setProfile({ id: u.uid, ...snap.data() } as UserProfile);
          }
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.error('Error in AuthStateChanged:', err);
      } finally {
        setLoading(false);
      }
    });

    // Safety timeout: if auth hasn't resolved in 10 seconds, force stop loading
    const timeout = setTimeout(() => {
      setLoading(prev => {
        if (prev) console.warn('Auth state resolution timed out.');
        return false;
      });
    }, 10000);

    return () => {
      unsub();
      clearTimeout(timeout);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
