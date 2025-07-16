import React, { createContext, useState } from 'react';
import auth from '@react-native-firebase/auth';
import useApiClient from '../utils/ApiConstants';

/**
 * This provider is created
 * to access user in whole app
 */

export const ChatContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // const [chatMessages, setChatMessages] = useState([]);
  const [chatMessages, setChatMessages] = useState({});

  

  return (
    <ChatContext.Provider
      value={{
        user,
        setUser,
        chatMessages,
        setChatMessages
        
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
