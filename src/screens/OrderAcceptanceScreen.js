import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useContext, useEffect } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import useApiClient from '../utils/ApiConstants'
import SlideToConfirm from './components/SlideToConfirm'
import { fakeOrder } from '../utils/fakeOrder'
import colors from '../utils/colors'
import { scale } from '../utils/scaling'
import { Icon } from 'react-native-elements'
import BlinkingXIcon from './components/BlinkingXIcon'
import { useOrderApi } from '../Api/useOrderApi'
import { toast } from '../utils/utilities'
import { AuthContext } from '../Context/AuthProvider'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Loading from '../components/Loading'
import BlinkingChatIcon from './components/BlinkingChatIcon'

const fontColor = { color: 'white' }

const OrderAcceptanceScreen = () => {
    const navigation = useNavigation()
    const { ApiClient } = useApiClient()
    const { user, setUser,tickets, setTickets } = useContext(AuthContext);
    const {acceptNoRiderTicket, getOrderInfo, acceptorderNotAcceptedTicket} = useOrderApi()
    const route = useRoute()
    const loading = false
    const [orderData, setOrderData] = React.useState(route?.params?.orderData)
    const ticketId = route?.params?.ticketId
    const orderId = `${orderData?.orderId}`
    const order = orderData
    const earnings =Number(
        (orderData?.billBreakDown?.riderShare ?? 0) +
        (orderData?.billBreakDown?.additionalRiderShare ?? 0))?.toFixed(2)
    const restaurantName = orderData?.restaurantId?.restaurantName
    const restaurantAddress = orderData?.restaurantId?.address
    const pickupDistance = orderData?.restaurantDistance ?? 0
    const deliveryDistance = orderData?.deliveryDistance ?? 0
    const distance = orderData?.billBreakDown?.distance ?? 0


    useEffect(() => {
        if(!orderData){
          AsyncStorage.getItem(`order-${route?.params?._id}`).then((data) => {
            if(data){
              setOrderData(JSON.parse(data))
            }else{
              getOrderInfo(route?.params?._id)
              .then(res => {
                setOrderData(res)
              }).catch(e => {
                toast('Something went wrong', 'error')
              })
            }
          })
        }
      },[])


    const slideConfirmed = () => {
        acceptorderNotAcceptedTicket({
            orderId: orderData?._id,
            accepted: true,
            ticketId: ticketId
        }).then(res => {
            toast("Accepted Successfully", 'success')
            let newTicket = {
                _id: ticketId,
                orderId: orderData?._id,
                orderNumber: orderData?.orderId,
            }
            setUser({
                ...user,
                orderAcceptance: user?.orderAcceptance?.length ? [...user?.orderAcceptance, newTicket] : [newTicket]
            })
            setTickets({...tickets, unassignedTickets: tickets?.unassignedTickets?.filter(ticket => ticket?._id !== ticketId)})
        }).catch(err => {
            toast("Failed to accept", 'error')
        }).finally(() => {
            navigation.goBack()
        
        })
    }

    const slideRejected = () => {
        acceptorderNotAcceptedTicket({
            orderId: orderData?._id,
            accepted: false
        }).then(res => {
            toast("Rejected Successfully", 'success')
        }).catch(err => {
            toast("Failed to update", 'error')
        }).finally(() => {
            navigation.navigate('Home')
        
        })
    }

    if(!orderData){
        return (
          <Loading />
        )
      }

    return (
        <View style={{
            flex: 1,
            backgroundColor: 'black'
        }}>
            <ScrollView style={{ ...styles.scrollView }} contentContainerStyle={{alignItems: 'center'}}>
                

                <View style={{ ...styles.borderContainer, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontWeight: 700, fontSize: scale(20), color: colors.white }} >
                        Order :
                    </Text>
                    <Text style={{ fontWeight: 700, fontSize: scale(22), color: colors.white }} >
                        {' '}{orderId?.slice(0, orderId?.length - 4)}{' '}
                    </Text>
                    <Text style={{ backgroundColor: colors.darkgreen, color: 'white', padding: scale(5), borderRadius: scale(10), fontWeight: 700, fontSize: scale(30) }}>
                        {orderId?.slice(orderId?.length - 4)}
                    </Text>
                </View>
                <View style={{
                    alignItems: 'center'
                }}>
                    <BlinkingChatIcon
                        icon={
                            <Icon
                                name='shopping-bag'
                                type='feather'
                                size={150}
                                color='white'
                            />
                        }
                        overlayIcon={
                            <Icon
                                name="close-circle"
                                type="material-community"
                                size={75}
                                color="red"
                            />
                        }
                    />
                </View>
                <Text style={{ fontWeight: 700, marginBottom:scale(10), fontSize: scale(20), textAlign: 'center', color: 'red' }} >
                    Order not Accepted !!
                </Text>
                <View style={styles.table}>
            {/* <Text style={styles.bold2}>Delivery Charges : Rs.{earnings}</Text> */}
            
            </View>
                
            </ScrollView>

            <SlideToConfirm
                sliderStyle={{
                    width: Dimensions.get('screen').width * 0.95,
                    position: 'absolute',
                    bottom: 5,
                    alignSelf: 'center',
                    borderRadius: 50,
                    paddingHorizontal: 20


                }}
                loading={loading}
                onSlideConfirmed={slideConfirmed}
                onSlideRejected={slideRejected}
                //   confirmedTipText={'Accepted'}
                unconfimredTipText={'Accept'}
                unconfirmedTipTextStyle={{
                    color: 'white',
                    fontSize: 25
                }}
                confirmedTipTextStyle={{
                    color: 'white',
                    fontSize: 25
                }}
            />
        </View>
    )
}

export default OrderAcceptanceScreen

const styles = StyleSheet.create({
    image: {
        flex: 1,
        // marginBottom: Platform === 'ios' ? height * 0.12 : height * 0.08
    },
    topContainer: {
        backgroundColor: '#ffffffab',
        flex: 0.3,
        justifyContent: 'center',
        alignItems: 'center'
    },
    lowerContainer: {
        backgroundColor: '#ffffffab',
        flex: 0.7
    },
    scrollView: {
        //   backgroundColor: '#ffff'
    },
    barContainer: {
        backgroundColor: '#ffff',
        borderTopRightRadius: 30,
        borderTopLeftRadius: 30
    },
    roundedBar: {
        backgroundColor: '#E9E9E9',
        width: '100%',
        alignSelf: 'center',
        height: 80,
        borderRadius: 30,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center'
    },
    iconContainer: {
        backgroundColor: '#6FCF97',
        width: 60,
        height: 60,
        borderRadius: 50,
        marginLeft: 10,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    textContainer: {
        marginLeft: 15
    },
    borderContainer: {
        borderBottomWidth: 1,
        marginTop: 20,
        paddingBottom: 20,
        borderBottomColor: colors.fontSecondColor,
        width: '90%',
        marginBottom: 30,
        alignSelf: 'center'
    },
    bold1: {
        ...fontColor,
        fontSize: 30,
        marginVertical: '5%'

    },
    bold2: {
        ...fontColor,
        fontSize: 20,
        fontWeight: '600'
    },
    normal: {
        ...fontColor,
        fontSize: 20
    },
    normal2: {
        ...fontColor,
        fontSize: 15
    },
    tableBottom: {
        flexDirection: 'row',
        borderTopColor: 'white',
        borderWidth: 2,
        width: '105%',
        marginTop: '5%'
        
    },
    separator: {
        width: 1,
        height: '150%',
        backgroundColor: 'white', // Set the color of the separator line
      },
      table: {
        borderWidth: 2,
        borderColor: 'white',
        width: '90%',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2%'
      },
      addressTable: {
        borderWidth: 2,
        borderColor: 'white',
        width: '90%',
        marginTop: '10%',
        borderRadius: 5,
        padding: 10
      },
      rejectBtn: {
        position: 'absolute',
        top: '10%',
        right: '2%',
        // height: '5%',
        backgroundColor: 'red',
        padding: '2%',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        zIndex: 100
      }
})