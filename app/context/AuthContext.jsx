import { signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';
import { get, ref } from 'firebase/database';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth, database } from '../../firebaseConfig';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [farmerData, setFarmerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔧 AuthContext initialized, setting up auth listener...');
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('🔔 Auth state changed:', firebaseUser ? `User: ${firebaseUser.email}` : 'No user');
      if (firebaseUser) {
        // Fetch farmer data from database
        console.log('📊 Fetching farmer data for:', firebaseUser.uid);
        const farmerRef = ref(database, `farmers/${firebaseUser.uid}`);
        const snapshot = await get(farmerRef);
        if (snapshot.exists()) {
          console.log('✅ Farmer data found:', snapshot.val().farmerId);
          setFarmerData(snapshot.val());
        } else {
          console.log('⚠️ No farmer data found in database');
        }
        setUser(firebaseUser);
        console.log('✅ User state updated in AuthContext');
      } else {
        console.log('❌ No authenticated user');
        setUser(null);
        setFarmerData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setFarmerData(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, farmerData, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
