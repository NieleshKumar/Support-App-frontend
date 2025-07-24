import React, { createContext, useEffect, useState } from 'react';
import auth from '@react-native-firebase/auth';
import useApiClient from '../utils/ApiConstants';
import AsyncStorage from '@react-native-async-storage/async-storage';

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


  useEffect(() => {
    AsyncStorage.setItem('user', JSON.stringify(user))
  }, [user]);

  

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
