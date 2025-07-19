import React, { createContext, useState } from 'react';
import auth from '@react-native-firebase/auth';
import useApiClient from '../utils/ApiConstants';

/**
 * This provider is created
 * to access user in whole app
 */

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // const [chatMessages, setChatMessages] = useState([]);
  const [chatMessages, setChatMessages] = useState({});
  const [chatRooms, setChatRooms] = useState({});
  const [tickets, setTickets] = useState({assignedTickets: [] , unassignedTickets: []})

  

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        chatMessages,
        setChatMessages,
        chatRooms,
        setChatRooms,
        tickets,
        setTickets
        
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
