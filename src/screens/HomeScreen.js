import React, { useState, useEffect, useContext, useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Alert, RefreshControl } from 'react-native';
import { List, Divider, Searchbar } from 'react-native-paper';
import Loading from '../components/Loading';
import useStatsBar from '../utils/useStatusBar';
import { EFFECTS, NO_RIDER, ORDER_CHAT, sampleThreads } from '../utils/constants';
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
import SlidingTabBar from './components/SlidingTabBar';
import Accordion from './components/Accordion';
import { displayNotification } from '../../utilities/displayNotification';
import { useOrderApi } from '../Api/useOrderApi';

export default function HomeScreen({ navigation }) {
  // useStatsBar('light-content');

  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const { user, setUser, chatMessages, setChatMessages, setChatRooms, chatRooms, tickets, setTickets } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState(0)

  const [isAvailable, setIsAvailable] = useState(user?.available)

  const { toggleAvailable, getSupportTickets } = useAuthApi()

  const { getOrderInfo } = useOrderApi()


  const handleGetTickets = () => {
    setLoading(true)
    getSupportTickets().then((res) => {
      setLoading(false)
    }).catch(err => {
      toast('Something went wrong', 'error')
    }).finally(() => {
      setLoading(false)
    })
  }


  useEffect(() => {
    // if (!Object.keys([] ?? {})?.length) {
    handleGetTickets()
    // }
  }, [])

  // useEffect(() => {
  //   if (Object.keys(chatRooms)?.length) {
  //     let threads = Object.values(chatRooms)
  //     // setThreads(threads)
  //   }

  // }, [chatRooms]);


  const handleAvailable = async (available) => {
    const res = await toggleAvailable(available)
    if (res) {
      setUser({ ...user, status: isAvailable ? "AVAILABLE" : "OFFLINE", available: isAvailable })
      toast('Availability Updated', 'success')
      setIsAvailable(available)
    } else {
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

      navigation.navigate('Room', { id: _id, id: item?.id, orderNumber: orderNumber, title: initialNotification?.notification?.data?.title })
    }
  }

  useEffect(() => {
    checkNotificationOrders()
  }, [])

  const updateChat = async (incomingData) => {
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

    messaging().getToken().then(token => console.log(token))

    const unsubscribe = messaging().onMessage(async remoteMessage => {
      let incomingData = JSON.parse(remoteMessage?.data?.data ?? '{}')
      console.log('type',incomingData?.type)
      if (incomingData?.type === ORDER_CHAT) {
        displayNotification(remoteMessage)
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
        updateChat(incomingData)

      }else  if (incomingData?.type === NO_RIDER) {
        console.log('no Rider')
        let token = incomingData?.data?.token
        let orderId = incomingData?.orderId
        getOrderInfo(orderId).then((res) => {
          let orderData = res?.data?.order
          displayNotification(remoteMessage)
          navigation.navigate('Order', { orderData })
        }).catch(err => {
          console.log(err)
          toast('Something went wrong', 'error')
        })
      }
    });

    return unsubscribe;
  }, []);

  const getname = (item) => {

  }

  const finalThreads = useMemo(() => {
    let assignedTickets = tickets?.assignedTickets?.filter(thread => thread?.type === (activeTab === 0 ? 'orderChat' : 'noRider'))
    let unassignedTickets = tickets?.unassignedTickets?.filter(thread => thread?.type === (activeTab === 0 ? 'orderChat' : 'noRider'))
    let currentTabTickets = assignedTickets?.length + unassignedTickets?.length
    let fullCount = tickets?.assignedTickets?.length +  tickets?.unassignedTickets?.length
    let chatCount = activeTab === 0 ? currentTabTickets :  fullCount - currentTabTickets
    let noRiderCount = activeTab === 1 ? currentTabTickets :  fullCount - currentTabTickets
    return {
      assignedTickets,
      unassignedTickets,
      chatCount,
      noRiderCount  
    }
  }, [activeTab, tickets])


  const onTabChange = () => {
    setActiveTab(activeTab === 0 ? 1 : 0)
  }

  const ChatTab = () => {
    return (
      <>
        <Searchbar
          placeholder="Search"
          onChangeText={setSearchQuery}
          value={searchQuery}
        />
        <Accordion title={`Assigned (${finalThreads?.assignedTickets?.length ?? 0})`}>

          <FlatList
            data={finalThreads?.assignedTickets}
            keyExtractor={item => item?._id ?? `${Math.random()}`}
            refreshControl={<RefreshControl onRefresh={handleGetTickets} />}
            ItemSeparatorComponent={() => <Divider />}
            ListEmptyComponent={() => (

              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: scale(100) }}>
                <Text style={{ fontSize: scale(20), fontWeight: 'bold', marginBottom: scale(10) }}>No support tickets found</Text>
                <Button
                  title='Get tickets'
                  type='outline'
                  titleStyle={{ color: colors.primary }}
                  icon={<Icon name='refresh' style={{ marginLeft: scale(20) }} color={colors.primary} />}
                  iconRight
                  onPress={handleGetTickets}
                />
              </View>
            )}
            renderItem={({ item }) => {
              let orderId = `${item?.orderNumber}` ?? ''
              return (
                <TouchableOpacity
                  onPress={() => navigation.navigate(activeTab === 0 ? 'Room' : 'Order', { _id: item.id, id: item?.id, orderNumber: item?.orderId, title: item?.title })}
                >

                  <List.Item
                    title={
                      <>
                        <Text style={{ fontWeight: 700, fontSize: scale(18) }} >
                          {' '}{orderId?.slice(0, orderId?.length - 4)}{' '}
                        </Text>
                        <Text style={{ backgroundColor: colors.darkgreen, color: 'white', padding: scale(5), borderRadius: scale(10), fontWeight: 700, fontSize: scale(25) }}>
                          {orderId?.slice(orderId?.length - 4)}
                        </Text>
                      </>
                    }
                    description={item?.chatData?.text}
                    titleNumberOfLines={1}
                    titleStyle={styles.listTitle}
                    descriptionStyle={styles.listDescription}
                    descriptionNumberOfLines={1}
                    style={{ backgroundColor: '#f5f5f5', ...EFFECTS.shadow, margin: 5, borderRadius: 10, padding: 10 }}
                  >

                  </List.Item>
                </TouchableOpacity>
              )
            }}
          />
        </Accordion>
        <Accordion title={`Un assigned (${finalThreads?.unassignedTickets?.length ?? 0})`}>

          <FlatList
            data={finalThreads?.unassignedTickets}
            keyExtractor={item => item?._id ?? `${Math.random()}`}
            ItemSeparatorComponent={() => <Divider />}
            ListEmptyComponent={() => (

              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: scale(100) }}>
                <Text style={{ fontSize: scale(20), fontWeight: 'bold', marginBottom: scale(10) }}>No support tickets found</Text>
                <Button
                  title='Get tickets'
                  type='outline'
                  titleStyle={{ color: colors.primary }}
                  icon={<Icon name='refresh' style={{ marginLeft: scale(20) }} color={colors.primary} />}
                  iconRight
                  onPress={handleGetTickets}
                />
              </View>
            )}
            renderItem={({ item }) => {
              let orderId = `${item?.orderNumber}` ?? ''
              return (
                <TouchableOpacity
                  onPress={() => navigation.navigate(activeTab === 0 ? 'Room' : 'Order', { _id: item.id, id: item?.id, orderNumber: item?.orderId, title: item?.title })}
                >

                  <List.Item
                    title={
                      <>
                        <Text style={{ fontWeight: 700, fontSize: scale(18) }} >
                          {' '}{orderId?.slice(0, orderId?.length - 4)}{' '}
                        </Text>
                        <Text style={{ backgroundColor: colors.darkgreen, color: 'white', padding: scale(5), borderRadius: scale(10), fontWeight: 700, fontSize: scale(25) }}>
                          {orderId?.slice(orderId?.length - 4)}
                        </Text>
                      </>
                    }
                    description={item?.chatData?.text}
                    titleNumberOfLines={1}
                    titleStyle={styles.listTitle}
                    descriptionStyle={styles.listDescription}
                    descriptionNumberOfLines={1}
                    style={{ backgroundColor: '#f5f5f5', ...EFFECTS.shadow, margin: 5, borderRadius: 10, padding: 10 }}
                  >

                  </List.Item>
                </TouchableOpacity>
              )
            }}
          />
        </Accordion>
      </>
    )
  }

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <View style={{ margin: scale(10), alignItems: 'center' }}>

        <LabeledSwitch
          onColor={colors.primary}
          offColor={'red'}
          onText='ONLINE'
          offText='OFFLINE'
          value={isAvailable}
          setValue={handleAvailable}
        />
      </View>
      <SlidingTabBar
        tabs={[
          `Chat Support (${finalThreads?.chatCount})`, 
          `No Rider (${finalThreads?.noRiderCount})`
        ]}
        onTabChange={onTabChange}
        tab1={
          <ChatTab />
        }
        tab2={<ChatTab />}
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
