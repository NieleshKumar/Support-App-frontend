import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Alert, RefreshControl, AppState, Dimensions } from 'react-native';
import { List, Divider, Searchbar } from 'react-native-paper';
import Loading from '../components/Loading';
import useStatsBar from '../utils/useStatusBar';
import { CHAT_NEEDED, EFFECTS, NO_RIDER, ORDER_ACCEPTANCE, ORDER_CHAT, sampleThreads } from '../utils/constants';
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
import { useFocusEffect } from '@react-navigation/native';

const {width} = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  // useStatsBar('light-content');

  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const lastHandledNotificationId = useRef(null);
  const { user, setUser, chatMessages, setChatMessages, setChatRooms, chatRooms, tickets, setTickets,
    activeTab, setActiveTab
  
  } = useContext(AuthContext);


  const [isAvailable, setIsAvailable] = useState(false)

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

  console.log(tickets)

  useEffect(() => {
      messaging().getToken().then(token => {
          setIsAvailable(token === user?.fcmToken && user?.available)
      })
  },[user])


  useEffect(() => {
    // if (!Object.keys([] ?? {})?.length) {
      if(!tickets?.unassignedTickets?.length){
        handleGetTickets()
      }
    // }
  }, [])

  // useEffect(() => {
  //   if (Object.keys(chatRooms)?.length) {
  //     let threads = Object.values(chatRooms)
  //     // setThreads(threads)
  //   }

  // }, [chatRooms]);

  useEffect(() => {
    notifee.requestPermission()
  },[])


  const handleAvailable = async (available) => {
    const res = await toggleAvailable(available)
    if (res) {
      let fcmToken = await messaging().getToken()
      setUser({ ...user, status: available ? "AVAILABLE" : "OFFLINE", available, fcmToken })
      toast('Availability Updated', 'success')
      setIsAvailable(available)
    } else {
      // setIsAvailable(!isAvailable)
      toast('Failed to update availability', 'error')
    }
  }

  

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

  const notificationHandler = async (incomingData = {}, initialNotification = false) => {
    let notificationTimeStamp = incomingData?.timestamp
    if(
      lastHandledNotificationId.current === notificationTimeStamp ||
      (lastHandledNotificationId?.current ?? 0) > notificationTimeStamp
    ){return}
    lastHandledNotificationId.current = notificationTimeStamp
    if (incomingData?.type === ORDER_CHAT) {
      displayNotification(remoteMessage)
      let data = incomingData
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
      let token = incomingData?.data?.token
      let orderId = incomingData?.orderId
      const ticketId = incomingData?.ticketId
      getOrderInfo(orderId).then((res) => {
        let orderData = res
        if(initialNotification){
          navigation.navigate('NoRider', { orderData, ticketId })
        }else{
          displayNotification(incomingData,() => navigation.navigate('NoRider', { orderData, ticketId }))
        }
        
      }).catch(err => {
        toast('Something went wrong', 'error')
      })
    }else  if (incomingData?.type === CHAT_NEEDED) {
      let token = incomingData?.data?.token
      let orderId = incomingData?.orderId
      const ticketId = incomingData?.ticketId
      getOrderInfo(orderId).then((res) => {
        let orderData = res
        if(initialNotification){
          navigation.navigate('ChatNeededScreen', { orderData, ticketId })
        }else{
          displayNotification(incomingData,() => navigation.navigate('ChatNeededScreen', { orderData, ticketId }))
        }
        
      }).catch(err => {
        toast('Something went wrong', 'error')
      })
    }else if(incomingData?.type  === ORDER_ACCEPTANCE){
      let token = incomingData?.data?.token
      let orderId = incomingData?.orderId
      const ticketId = incomingData?.ticketId
      getOrderInfo(orderId).then((res) => {
        let orderData = res
        if(initialNotification){
          navigation.navigate('OrderAcceptanceScreen', { orderData, ticketId })
        }else{
          displayNotification(incomingData,() => navigation.navigate('OrderAcceptanceScreen', { orderData, ticketId }))
        }
        
      }).catch(err => {
        toast('Something went wrong', 'error')
      })
    }
  }

  useEffect(() => {

    const unsubscribe = messaging().onMessage(async remoteMessage => {
      let incomingData = JSON.parse(remoteMessage?.data?.data ?? '{}')
      notificationHandler(incomingData)
    });

    return unsubscribe;
  }, []);

  const checkNotificationOrders = async () => {
    // let platform = Platform.OS
    let initialNotification = await notifee.getInitialNotification()
    if (initialNotification) {
      let incomingData = initialNotification?.notification?.data ?? {}
      notificationHandler(incomingData, true)
    }
  }

  useEffect(() => {
    checkNotificationOrders()
  }, [])

  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        checkNotificationOrders()
      }

      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const getname = (item) => {

  }

  const finalThreadsChat = useMemo(() => {
    // let assignedTickets = tickets?.assignedTickets?.filter(thread => thread?.type === (activeTab === 0 ? 'orderChat' : 'noRider'))
    let assignedTickets = user?.orderChat 
    let unassignedTickets = tickets?.unassignedTickets?.filter(thread => thread?.type === 'orderChat' )
    return {
      assignedTickets,
      unassignedTickets,
      count: (assignedTickets?.length ?? 0) + (unassignedTickets?.length ?? 0), 
    }
  }, [activeTab, tickets, user])
  const finalThreadsRiders = useMemo(() => {
    // let assignedTickets = tickets?.assignedTickets?.filter(thread => thread?.type === (activeTab === 0 ? 'orderChat' : 'noRider'))
    let assignedTickets = user?.noRiders
    let unassignedTickets = tickets?.unassignedTickets?.filter(thread => thread?.type === 'noRider')
    
    return {
      assignedTickets,
      unassignedTickets,
      count: (assignedTickets?.length ?? 0) + (unassignedTickets?.length ?? 0),
    }
  }, [activeTab, tickets, user])


  const finalThreadsOrderAcceptance = useMemo(() => {
    // let assignedTickets = tickets?.assignedTickets?.filter(thread => thread?.type === (activeTab === 0 ? 'orderChat' : 'noRider'))
    let assignedTickets = user?.orderAcceptance
    let unassignedTickets = tickets?.unassignedTickets?.filter(thread => thread?.type === 'orderAcceptance')
    return {
      assignedTickets,
      unassignedTickets,
      count: (assignedTickets?.length ?? 0) + (unassignedTickets?.length ?? 0),
    }
  })

  const onTabChange = () => {
    setActiveTab(activeTab === 0 ? 1 : 0)
    AsyncStorage.setItem('activeTab', `${activeTab === 0 ? 1 : 0}`)
  }

  const handleSearchSubmit = (text) => {
    if(text?.length !== 13 || isNaN(text)){
      toast('Please enter valid order number', 'error')
    }
    
    // setSearchQuery()
  }

  const TabList = ({finalThreads = {}, type = 'chat'}) => {
    return (
      <>
        <Searchbar
          placeholder="Search"
          // onChangeText={setSearchQuery}
          // onSubmitEditing={handleSearchSubmit}
          value={searchQuery}
          onFocus={() => navigation.navigate('search')}
          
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
                  onPress={() => navigation.navigate(
                    type === 'chat' ? 'Room' : type === 'rider' ? 'Order' : 'IncomingOrderScreen', 
                    
                    { _id: item?.orderId, id: item?.id, orderNumber: item?.orderId, title: item?.title, ticketId:item?._id, firstScreen: true })}
                >

                  <List.Item
                    title={
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontWeight: 700, fontSize: scale(18) }} >
                          {' '}{orderId?.slice(0, orderId?.length - 4)}{' '}
                        </Text>
                        <Text style={{ backgroundColor: colors.darkgreen, color: 'white', padding: scale(3), borderRadius: scale(10), fontWeight: 700, fontSize: scale(25) }}>
                          {orderId?.slice(orderId?.length - 4)}
                        </Text>
                        {/* {orderData?.isAccepted &&
                          <View>
                            <CountdownTimer
                              minutes={totalPrep / 60}
                              alertMinutes={2}
                              blinkOnFinish={true}
                            />
                          </View>
                        } */}
                      </View>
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
                  onPress={() => {
                    navigation.navigate(type === 'chat' ? "ChatNeededScreen" : type === 'order' ? 'OrderAcceptanceScreen' : 'NoRider', { ticketId: item?._id, _id : item?.orderId })
                    // navigation.navigate(activeTab === 0 ? 'Room' : 'Order', { _id: item?.orderId, id: item?.id, orderNumber: item?.orderId, title: item?.title, firstScreen: true })
                  }
                  }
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

  const RiderTab = () => <TabList finalThreads={finalThreadsRiders} type='rider'/>
  const ChatTab = () => <TabList finalThreads={finalThreadsChat} type='chat' />
  const OrderTab = () => <TabList finalThreads={finalThreadsOrderAcceptance} type='order' />



  return (
    <View style={styles.container}>
      <FlatList 
      data={[]}
      style={{ flex: 1, width: width,       }}
      refreshControl={<RefreshControl onRefresh={handleGetTickets} />}
        ListHeaderComponent={
          <>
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
            <View
  style={{
    flexDirection: 'row',
    // flexWrap: 'wrap', // ✅ allows text to wrap to next line
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingRight: scale(50),
    paddingVertical: scale(5),
  }}
>
  <Text style={{ fontSize: scale(12),fontWeight: 400, }}>
    Live Orders: {tickets?.liveOrdersCount ?? 0}
  </Text>
  <Text style={{ fontSize: scale(12), fontWeight: 400, }}>
    Live Riders: {tickets?.liveRidersCount ?? 0}
  </Text>
  <Text style={{ fontSize: scale(12), fontWeight: 400, }}>
    Live Tickets: {tickets?.ticketsCount ?? 0}
  </Text>
</View>

            <SlidingTabBar
              tabs={[
                `Chat Support (${finalThreadsChat?.count})`,
                `No Rider (${finalThreadsRiders?.count})`,
                `Not Accepted (${finalThreadsOrderAcceptance?.count})`,
              ]}
              tabContents={[
                <ChatTab />,
                <RiderTab />,
                <OrderTab />,
              ]}
              onTabChange={(index) => { }} />
          </>
        }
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
