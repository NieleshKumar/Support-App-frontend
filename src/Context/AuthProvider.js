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
  const [activeTab, setActiveTab] = useState(0);

  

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
        setTickets,
        activeTab,
        setActiveTab,
        
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
