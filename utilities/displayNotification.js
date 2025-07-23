import notifee, { AndroidCategory, AndroidImportance, EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'
import { NOTIFICATION_CONSTANTS } from '../src/utils/constants';

export async function displayNotification(remoteMessage = null, callback = () => { }) {
    await notifee.requestPermission()
    const data = remoteMessage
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
  
    notifee.onForegroundEvent(({ type, detail }) => {
      switch (type) {
        case EventType.DISMISSED:
          break;
        case EventType.PRESS:
          callback()
          break;
      }
    })
  }


  const notificationClickHandler = (type, detail, navigation) => {
    if (type === 1) {
      const notification = detail.notification;
      const action = notification.android?.pressAction;
      if (action) {
        call
      }
    }
  }

  
  export const intializeForeGroundNotification = async (navigation) => {
    await notifee.requestPermission()
    
    notifee.onForegroundEvent(({ type, detail }) => {
     notificationClickHandler(type,detail, navigation)
    });
  
    notifee.onBackgroundEvent(async({type, detail}) => {
      notificationClickHandler(type,detail, navigation)
    })
  
    
  }