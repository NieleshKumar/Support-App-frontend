import { useContext } from "react";
import { AuthContext } from "../Context/AuthProvider";
import useApiClient from "../utils/ApiConstants";
import { toast } from "../utils/utilities";
import messaging from "@react-native-firebase/messaging";
import AsyncStorage from "@react-native-async-storage/async-storage";


export function useOrderApi() {

    const {  user, setUser } = useContext(AuthContext)

    const {ApiClient} = useApiClient()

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
      return false
    }
  };

  const cancelOrder = async (orderId, reason) => {
    try {
      const res = await  ApiClient.put('/orders/cancelOrder',{
        orderId,
        reason
      })
      return res.status === 200
    } catch (e) {
      return false
    }
  };


  const orderPrepared = async (orderId) => {
    try {
      const res = await  ApiClient.put('/orders/orderPrepared',{
        orderId
      })
      return res.status === 200
    } catch (e) {
      return false
    }
  };


  const riderAvailable = async ({
    orderId, otp,deliveryCharge
  }) => {

    try {
      const res = await ApiClient.put('/orders/riderAvailable',{
        orderId,
      })
      return res.status === 200
    } catch (e) {
      return false
    }
  }
  const assignExternalRider = async ({
    orderId, otp,deliveryCharge
  }) => {

    try {
      const res = await ApiClient.put('/orders/assignExternalRider',{
        orderId,
        otp,
        price: deliveryCharge
      })
      return res?.status === 200
    } catch (e) {
      return false
    }
  }
  const deliverOrderExternal = async ({
    orderId
  }) => {

    try {
      const res = await ApiClient.put('/orders/deliverOrderExternal',{
        orderId
      })
      return res.status === 200
    } catch (e) {
      return false
    }
  }

  const getOrderInfoByNumber = async (orderId) => {
    return new Promise((resolve, reject) => {
      ApiClient.get(`customerSupport/getOrderByNumber/${orderId}`)
      .then(res => {
        resolve(res?.data?.order)
        AsyncStorage.setItem(`order-${orderId}`, JSON.stringify(res?.data?.order))
      }).catch(err => {
        reject(err)
      })
    })
  }
  const getOrderInfo = async (orderId) => {
    return new Promise((resolve, reject) => {
      ApiClient.get(`orders/orderInfo/${orderId}`)
      .then(res => {
        resolve(res?.data?.order)
        AsyncStorage.setItem(`order-${orderId}`, JSON.stringify(res?.data?.order))
      }).catch(err => {
        reject(err)
      })
    })
  }

  const acceptNoRiderTicket = async ({orderId, ticketId, accepted=false}) => {
    let supportFcm = await messaging().getToken()
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/acceptNoRiderSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId,
        supportFcm
      })
      .then(res => {
        resolve(res?.data?.order)
      }).catch(err => {
        reject(err)
      })
    })
  }

  const acceptorderNotAcceptedTicket = async ({orderId, ticketId, accepted=false}) => {
    let supportFcm = await messaging().getToken()
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/acceptOrderNotAcceptedSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId,
        supportFcm
      })
      .then(res => {
        resolve(res?.data?.order)
      }).catch(err => {
        reject(err)
      })
    })
  }

  const closeNoRiderTicket = async ({orderId, ticketId, accepted=false}) => {
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/closeNoRiderSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId
      })
      .then(res => {
        resolve(res?.data)
      }).catch(err => {
        reject(err)
      })
    })
  }
  const closeOrderNotAcceptedTicket = async ({orderId, ticketId, accepted=false}) => {
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/closeOrderNotAcceptedSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId
      })
      .then(res => {
        resolve(res?.data)
      }).catch(err => {
        reject(err)
      })
    })
  }

  const noRiderAvailable = async ({orderId, ticketId, accepted=false}) => {
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/noRiderFound`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId
      })
      .then(res => {
        resolve(res?.data)
        
      }).catch(err => {
        reject(err)
      })
    })
  }

  const acceptOrderChatTicket = async ({orderId, ticketId, accepted=false}) => {
    let supportFcm = await messaging().getToken()
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/acceptOrderChatSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId,
        supportFcm
      })
      .then(res => {
        resolve(res?.data?.order)
        
      }).catch(err => {
        reject(err)
      })
    })
  }

  const closeOrderChatTicket = async ({orderId, ticketId, accepted=false}) => {
    return new Promise((resolve, reject) => {
      ApiClient.post(`orders/closeOrderChatSupport`,{
        orderId, 
        supportId: user?._id, 
        accepted,
        ticketId
      })
      .then(res => {
        resolve(res?.data)
        
      }).catch(err => {
        reject(err)
      })
    })
  }


  


  return {
    login,
    cancelOrder,
    orderPrepared,
    assignExternalRider,
    deliverOrderExternal,
    getOrderInfo,
    acceptNoRiderTicket,
    acceptOrderChatTicket,
    closeNoRiderTicket,
    closeOrderChatTicket,
    noRiderAvailable,
    getOrderInfoByNumber,
    riderAvailable,
    acceptorderNotAcceptedTicket,
    closeOrderNotAcceptedTicket
   
  };
}