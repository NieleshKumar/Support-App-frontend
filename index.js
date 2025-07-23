/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';
import messaging from '@react-native-firebase/messaging';
import { NO_RIDER, ORDER_CHAT, orderInfoUrl } from './src/utils/constants';
import notifee, { AndroidCategory, AndroidImportance, AndroidVisibility } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';



messaging().setBackgroundMessageHandler(async remoteMessage => {
    // console.log('Message handled in the background!', remoteMessage);

    let incomingData = JSON.parse(remoteMessage?.data?.data ?? '{}')

    if (incomingData?.type === ORDER_CHAT) {
      let data = JSON.parse(remoteMessage?.data?.data ?? "{}")
      let newMessage = data?.data?.messageData?.chatData
      let orderId = data?.data?.orderId
      let messageCount = newMessage?.messageCount

      let savedChat = await AsyncStorage.getItem(`chat-${orderId}`)
      let messages = savedChat?.length ? JSON.parse(savedChat) : []
      // Insert the newMessage in the correct position

      for (let i = 0; i < messages?.length; i++) {
        if (newMessage?.messageCount < messages?.[i]?.messageCount) {
          messages.splice(i, 0, newMessage);
          break;
        }
      }

      // If the newMessage has the highest messageCount, add it at the end
      if (!messages?.includes(newMessage)) {
        messages?.push(newMessage);
      }
      await AsyncStorage.setItem(`chat-${orderId}`, JSON.stringify(messages ?? []))
      data = JSON.parse(remoteMessage?.data?.data ?? "{}")

      // Create a channel (required for Android)
      const channelId = await notifee.createChannel({
        id: 'important',
        name: 'Important Notifications',
        importance: AndroidImportance.HIGH,
      });
      notifee.displayNotification({
        title: data?.title ?? data?.info?.title ?? data?.data?.title ?? NOTIFICATION_CONSTANTS.title,
        body: data?.message ?? data?.info?.message ?? data?.data?.message,
        data: data?.info ?? data,
        android: {
          channelId,

          // Remote image
          // largeIcon: require('../assets/images/hot_delivery.png'),
          smallIcon: 'ic_launcher',
          // circularLargeIcon: require('../assets/images/hot_delivery.png'),
          // style:{ 
          //   type: AndroidStyle.BIGPICTURE,`
          //   // picture: getbase64Image(data?.info?.image)
          // },
          pressAction: {
            id: 'default',
            launchActivity: 'com.fudeaze.rider.MainActivity', // for Android
            mainComponent: 'App', // for React Navigation

          }
        },
      });
    }
    if (incomingData?.type === NO_RIDER) {
      try {
        let token = incomingData?.token
        let orderId = incomingData?.orderId
        console.log(token, orderId, 'incomingData');
        console.log(`${orderInfoUrl}/${orderId}`)
        let resp = await axios.get(`${orderInfoUrl}/${orderId}`,{headers: {authorization: token}})
        console.log('status', resp.status);
        if(resp.status !== 200){return}
        console.log('here',resp.data);
  
        const channelId = await notifee.createChannel({
          id: 'noRider',
          name: 'Important Notifications',
          importance: AndroidImportance.HIGH,
          // category: AndroidCategory.CALL,
          sound: 'incoming_order',
          loopSound: true,
      });
        let remoteMessage = incomingData
        remoteMessage['data']=resp.data?.order
        console.log(96)
        notifee.displayNotification({
          title: '<b> New Incoming order</b>',
          body: remoteMessage?.message,
          sound: 'incoming_order',
          id: 'noRider',
          data: remoteMessage,
        android: {
          channelId,
          smallIcon: 'ic_launcher', // optional, defaults to 'ic_launcher'.
          visibility: AndroidVisibility.PUBLIC,
          importance: AndroidImportance.HIGH,
          category: AndroidCategory.CALL,
          sound: 'incoming_order',
          loopSound: true,
          // pressAction is needed if you want the notification to open the app when pressed
          pressAction: {
            id: 'default',    
          },
          fullScreenAction:{
          
              // // For custom component:
              // id: 'default',
              // mainComponent: 'custom-component',
        
              // For Android Activity other than the default:
              visibility: AndroidVisibility.PUBLIC,
              importance: AndroidImportance.HIGH,
              category: AndroidCategory.CALL,
              id: 'noRider',
              launchActivity: 'com.fudeaze.support.MainActivity',
              
          },
          lightUpScreen: true,
          
  
        },
        });
        const res = await AsyncStorage.setItem("noRider", JSON.stringify(incomingData?.data ?? {}))
      } catch (error) {
        console.log('error',error)
      }
    }
  });
  notifee.onBackgroundEvent(async () => {
    
  })
AppRegistry.registerComponent(appName, () => App);
