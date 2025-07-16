import React, { useContext, useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
// import auth from '@react-native-firebase/auth';
import AuthStack from './AuthStack';
import HomeStack from './HomeStack';
import { AuthContext } from '../Context/AuthProvider';
import Loading from '../components/Loading';
import Toast from 'react-native-toast-message'
import { StyleSheet, Text, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthApi } from '../Api/useAuthApi';


export default function Routes() {
  const { user, setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  const {logout} = useAuthApi()

  // Handle user state changes
  function onAuthStateChanged(user) {
    setUser(user);
    if (initializing) setInitializing(false);
    setLoading(false);
  }

  const refreshCallBack = async (userStored) => {
    setUser(userStored)
    setLoading(false)
  }
  const initialiseApp = async () => {
    try {
      
      let userStored = await AsyncStorage.getItem('user')
      
      if (!userStored) {  setLoading(false); logout(); return }
      userStored = JSON.parse(userStored)
        refreshCallBack(userStored)
    } catch (error) {
      console.log('e', error);
    }
  }



  useEffect(() => {
		// const unsubscribe = NetInfo.addEventListener((state) => {
		// 	setConnected(state.isConnected);
    //   if(state.isConnected){
        initialiseApp()
    //   }
			
		// });

		// return () => {
		// 	unsubscribe();
		// };
	}, []); 

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={{ flex: 1 }} >
    <NavigationContainer >
      {user ? <HomeStack /> : <AuthStack />}
      <Toast />
    </NavigationContainer>
    </View>
  );
}
