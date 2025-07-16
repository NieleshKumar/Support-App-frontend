import axios from "axios"
import { useContext } from "react"
import { BASE_URL, ORDER_CHAT_URL, WORKER_URL } from "./constants"
import messaging from '@react-native-firebase/messaging'
import { AuthContext } from "../Context/AuthProvider"
import AsyncStorage from "@react-native-async-storage/async-storage"



// export const BASE_URL = "https://00a1-49-204-197-52.ngrok-free.app/"
 
const useApiClient = () => {

    const {  user, setUser } = useContext(AuthContext)
    // const { saveInfoAndLogin } = useLogin()
  async function saveInfoAndLogin(data) {
    setUser(data)
    await AsyncStorage.setItem('user', JSON.stringify(data))
  }

    const getInstance = (url = BASE_URL) => {
        const instance = axios.create({
            baseURL: url,
            timeout: 15 * 1000, // Adjust timeout as needed
            headers: {
              Authorization: user?.authToken
          }
          });
        instance.interceptors.request.use(function (config) {
          // Log the route being called
          // console.log('Calling API route:', config.url);
          return config;
        }, function (error) {
          return Promise.reject(error);
        });

        instance.interceptors.response.use(
          response => response,
          async error => {
              const { config, response } = error;

              if (response && response.status === 404) {
                // If the status code is 404, return null without throwing an error
                // console.log('Resource not found, returning null');
                return Promise.resolve(null); // Return null in case of 404
              }
              
            if (response && response.status === 403 && !config.__isRetryRequest) {
              console.log('tken', response.status )
                let fcmToken = await messaging().getToken()
              try {
                const tokenResponse = await instance.post('/customerSupportAuth/token', {
                    refreshToken: user?.refreshToken,
                    fcmToken: fcmToken
                  // Include any necessary payload for token request
                });
                if(tokenResponse.status !== 200) {
                    logout()
                }
                // Retry the original request with the new token
                config.headers.Authorization = `${tokenResponse.data.authToken}`;
                let tempUser = {...user}
                tempUser['authToken'] = tokenResponse.data.authToken
                tempUser['fcmToken'] = tokenResponse?.data?.fcmToken
                
                saveInfoAndLogin(tempUser)
                config.__isRetryRequest = true;
                return instance(config);
              } catch (tokenError) {
                // Handle error fetching token or any other failure
                return Promise.reject(tokenError);
              }
            }
            return Promise.reject(error);
          }
        );
    
        return instance;
    }

  // const ApiClient = axios.create({
  //       baseURL: BASE_URL,
  //       timeout: 15 * 1000,
  //       headers: {
  //           // Authorization: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6Im93bmVyMiIsImlhdCI6MTY5MzI0MjM5MSwiZXhwIjoxNjkzMjQ3NzkxfQ.DqSkOIptfNLdnlavpTGFlHoL4FeH82OTszXeOQwDZLw"
  //           Authorization: user?.authToken
  //       }
  //   })

  const ApiClient = getInstance()
  const WorkerClient = getInstance(WORKER_URL)
  const orderClient = getInstance(ORDER_CHAT_URL)
    return{
        ApiClient,
        WorkerClient,
        orderClient
    }
}


export default useApiClient

export const multiPartHeader = {
    headers: {
        "Content-Type": "multipart/form-data",
    }
}


// export const WORKER_URL = "https://updatemenu.p-vams-kiran.workers.dev/"
export const GET_CHAT_URL = "https://pub-5cde4534d2f7408caf448dff3ea19539.r2.dev/"

export const BAD_REQUEST =  'ERR_BAD_REQUEST'
export const bundleVerion = "0.0.1"
export const isBundle = false