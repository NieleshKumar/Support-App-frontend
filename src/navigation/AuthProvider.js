import React, { createContext, useState } from 'react';
import auth from '@react-native-firebase/auth';

/**
 * This provider is created
 * to access user in whole app
 */

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login: async (email, password) => {
          try {
            // await auth().signInWithEmailAndPassword(email, password);
            console.log('signin')
          } catch (e) {
            console.log(e);
          }
        },
        register: async (email, password) => {
          try {
            // await auth().createUserWithEmailAndPassword(email, password);
            console.log('signup')
          } catch (e) {
            console.log(e);
          }
        },
        logout: async () => {
          try {
            // await auth().signOut();
            console.log('logout')
          } catch (e) {
            console.error(e);
          }
        }
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
