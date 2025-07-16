import { Dimensions } from 'react-native';
import Toast from 'react-native-toast-message'
const {height} = Dimensions.get('window');

import { Linking, Alert, Platform } from 'react-native'

export const toast = (text, type='info') => {
    // ToastAndroid.show(text, ToastAndroid.SHORT)
    Toast.show({
      type: type,
      text1: text,
     position: 'top',
     swipeable: true,
    //  topOffset: height * 0.85 ,
    });
  }

  export function getRemainingCookingTime(startTime, prepTimeMinutes = null) {
    if(!prepTimeMinutes || !startTime){return 0}
    try {
      
      let diff = new Date(startTime).valueOf() + prepTimeMinutes * 1000 * 60 - new Date().valueOf()
      return diff/1000
    } catch (error) {
      return 0
    }
  
  }



  export const callNumber = phone => {
    let phoneNumber = phone
    if (Platform.OS !== 'android') {
      phoneNumber = `telprompt:${phone}`
    } else {
      phoneNumber = `tel:${phone}`
    }
    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (!supported) {
          Alert.alert('Phone number is not available')
        } else {
          return Linking.openURL(phoneNumber)
        }
      })
      .catch(err => console.log(err))
  }
  