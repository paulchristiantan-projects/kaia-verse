import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import Auth from './Auth';
import MessageBoard from './MessageBoard';
import AdminPanel from './AdminPanel';

const AuthApp = () => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      // Admin status is verified server-side: an /admins/{uid} document must
      // exist. This cannot be spoofed from the client, unlike a hardcoded
      // email list. Firestore rules enforce the same check for every write.
      if (currentUser) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch (error) {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, var(--kaia-primary), #b8296b)'
      }}>
        <div style={{ color: 'white', fontSize: '1.2rem' }}>Loading...</div>
      </div>
    );
  }

  if (user) {
    return isAdmin ? <AdminPanel /> : <MessageBoard />;
  }

  return <Auth onAuthSuccess={() => setUser(auth.currentUser)} />;
};

export default AuthApp;
