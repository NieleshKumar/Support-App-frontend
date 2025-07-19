import { useContext } from "react";
import { AuthContext } from "../Context/AuthProvider";
import useApiClient from "../utils/ApiConstants";
import { toast } from "../utils/utilities";
import messaging from "@react-native-firebase/messaging";
import AsyncStorage from "@react-native-async-storage/async-storage";


export function useAuthApi() {

    const {  user, setUser, chatMessages, setChatMessages, setChatRooms,tickets,
      setTickets } = useContext(AuthContext)

    const { orderClient, ApiClient } = useApiClient()

  const login = async (phoneNumber, password) => {
    let fcmToken = await messaging().getToken()
    try {
      const res = await ApiClient.post('/customerSupportAuth/login', {phoneNumber, password, fcmToken})
      if(res?.status === 200){
        setUser(res.data)
        await AsyncStorage.setItem('user', JSON.stringify(res.data))
        toast('Login Successfully', 'success')
        return true
      }else{
        toast('Login Failed', 'error')
        return false
      }
    } catch (e) {
      toast('Login Failed', 'error')
      console.log(e);
      return false
    }
  };

  const register = async (phoneNumber, password) => {
    try {
      // await auth().createUserWithEmailAndPassword(email, password);
      const res = await ApiClient.post('/customerSupportAuth/signup', {phoneNumber, password})
      return res.status === 200
    } catch (e) {
      return false
    }

  };

  const logout = async () => {
    try {
      setUser(null)
      await AsyncStorage.clear()
    } catch (e) {
      console.error(e);
    }
  };

  const toggleAvailable = async (available) => {
    let payload = {
      available,
      _id: user?._id,
      fcmToken: await messaging().getToken()
    }
    try {
      const res = await ApiClient.post('/customerSupportAuth/availability', payload)
      return res.status === 200
    } catch (e) {
      console.log('e',e)
      return false
    }
  };

  const getSupportTickets = () => {
    return new Promise((resolve, reject) => {
      ApiClient.get(`/customerSupport/tickets/${user?._id}`)
      .then(res => {
        let newTickets = res?.data ?? tickets
        setTickets(newTickets)

        // let tempChat = {}
        // tickets?.forEach(ticket => {
        //   tempChat[ticket.id] = ticket
        // });
        // setChatRooms(tempChat)

        if(!newTickets){
          toast('No tickets found', 'info')
        }
          resolve(true)
      }).catch(err => {
        console.log('err')
        resolve([])
      })
    })
  }


  return {
    login,
    register,
    logout,
    toggleAvailable,
    getSupportTickets
  };
}