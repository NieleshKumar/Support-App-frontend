import React, { useState, useEffect, useContext } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Alert } from 'react-native';
import { List, Divider, Searchbar } from 'react-native-paper';
import Loading from '../components/Loading';
import useStatsBar from '../utils/useStatusBar';
import { EFFECTS, ORDER_CHAT, sampleThreads } from '../utils/constants';
import messaging from '@react-native-firebase/messaging'
import LabeledSwitch from '../components/LabeledSwitch';
import colors from '../utils/colors';
import { scale } from '../utils/scaling';
import { AuthContext } from '../Context/AuthProvider';
import { useAuthApi } from '../Api/useAuthApi';
import { toast } from '../utils/utilities';
import notifee, { AndroidCategory, AndroidImportance } from '@notifee/react-native';
import { Button, Icon } from 'react-native-elements';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  // useStatsBar('light-content');

  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const { user, setUser, chatMessages, setChatMessages, setChatRooms, chatRooms } = useContext(AuthContext);

  const [isAvailable, setIsAvailable] = useState(user?.available)

  const {toggleAvailable, getSupportTickets} = useAuthApi()

  
  
  const handleGetTickets = () => {
    setLoading(true)
    getSupportTickets().then((res) => {
      setLoading(false)
    }).catch(err => {
      toast('Something went wrong', 'error')
    })
  }
  
  
    useEffect(() => {
      if(!Object.keys([]?? {})?.length){   
        handleGetTickets()
      }
    }, [])

  useEffect(() => {
    if(Object.keys(chatRooms)?.length){
      let threads = Object.values(chatRooms)
      setThreads(threads)
    }
    
  }, [chatRooms]);

 
  const handleAvailable = async (available) => {
    const res = await toggleAvailable(available)
    if(res){
      setUser({...user, status: isAvailable ? "AVAILABLE" : "OFFLINE", available: isAvailable})
      toast('Availability Updated', 'success')
      setIsAvailable(available)
    }else{
      // setIsAvailable(!isAvailable)
      toast('Failed to update availability', 'error')
    }
  }

  const checkNotificationOrders = async () => {
    // let platform = Platform.OS
    let initialNotification = await notifee.getInitialNotification()
    if (initialNotification?.notification?.data?.type === ORDER_CHAT) {
      let _id = initialNotification?.notification?.data?.orderId

      let orderNumber = initialNotification?.notification?.data?.data?.messageData?.chatData?.orderNumber
      if (!orderNumber) { return }

      navigation.navigate('Room', { id: _id, id:item?.id, orderNumber: orderNumber, title : initialNotification?.notification?.data?.title })
    }
  }

  useEffect(() => {
    checkNotificationOrders()
  }, [])


  const updateChat = async(incomingData) => {
    const orderId = incomingData?.data?._id;
  if (!orderId) return;

  const message = incomingData?.data?.messageData?.chatData;
  if (!message) return;

  setChatMessages(prevMessages => ({
    ...prevMessages,
    [orderId]: [...(prevMessages[orderId] || []), message]
  }));
  }


  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      if(incomingData?.type === ORDER_CHAT){
        displayNotification(remoteMessage)
        let data = JSON.parse(remoteMessage?.data?.data ?? "{}")
        let newMessage = data?.data?.messageData?.chatData
        let orderId = data?.data?._id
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
        updateChat(incomingData)

      }
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <Loading />;
  }


  const getname = (item) => {
    
  }

  const finalThreads = threads?.filter(thread => thread)

  return (
    <View style={styles.container}>
      <View style={{margin: scale(10), alignItems: 'center'}}>

      <LabeledSwitch 
          onColor={colors.primary}
          offColor={'red'}
          onText='ONLINE'
          offText='OFFLINE'
          value={isAvailable}
          setValue={handleAvailable}
      />
      </View>
      <Searchbar
      placeholder="Search"
      onChangeText={setSearchQuery}
      value={searchQuery}
    />
      <FlatList
        data={finalThreads}
        keyExtractor={item => item?._id ?? `${Math.random()}`}
        ItemSeparatorComponent={() => <Divider />}
        ListEmptyComponent={() => (
        
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: scale(100) }}>
            <Text style={{ fontSize: scale(20), fontWeight: 'bold', marginBottom: scale(10) }}>No support tickets found</Text>
            <Button
              title='Get tickets'
              type='outline'
              titleStyle={{ color: colors.primary }}
              icon={<Icon name='refresh' style={{marginLeft: scale(20)}} color={colors.primary} />}
              iconRight
              onPress={handleGetTickets}
            />
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('Room', { _id: item.id, id:item?.id, orderNumber: item?.orderId, title: item?.title })}
          >
            <List.Item
              title={item?.title}
              description={item?.chatData?.text}
              titleNumberOfLines={1}
              titleStyle={styles.listTitle}
              descriptionStyle={styles.listDescription}
              descriptionNumberOfLines={1}
              style={{ backgroundColor: '#f5f5f5', ...EFFECTS.shadow, margin: 5, borderRadius: 10, padding: 10 }}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1
  },
  listTitle: {
    fontSize: 22,
    // EFFECTS
  },
  listDescription: {
    fontSize: 16
  }
});
