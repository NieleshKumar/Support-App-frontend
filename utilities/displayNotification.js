import notifee, { AndroidCategory, AndroidImportance } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'
import { NOTIFICATION_CONSTANTS } from '../src/utils/constants';

export async function displayNotification(remoteMessage = null, callback = () => { }) {
    await notifee.requestPermission()
    // console.log(remoteMessage)
  
    const data = JSON.parse(remoteMessage?.data?.data ?? "{}")
    console.log(data)
    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: 'important',
      name: 'Important Notifications',
      importance: AndroidImportance.HIGH,
    });
  
    notifee.displayNotification({
      title: data?.title ?? data?.info?.title ?? data?.data?.title ?? NOTIFICATION_CONSTANTS.title,
      body: data?.message ?? data?.info?.message ?? data?.data?.message,
      data: data,
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        pressAction: {
          id: 'default',
          launchActivity: 'com.fudeaze.support.MainActivity',
          mainComponent: 'App', // for React Navigation
  
        }
      },
    });
  
  
  }
  
  export const intializeForeGroundNotification = async (navigation) => {
    
    
    notifee.onForegroundEvent(({ type, detail }) => {
     notificationClickHandler(type,detail, navigation)
    });
  
    notifee.onBackgroundEvent(async({type, detail}) => {
      notificationClickHandler(type,detail, navigation)
    })
  
    
  }