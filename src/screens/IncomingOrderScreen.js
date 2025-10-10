import { Dimensions, StyleSheet, Text, View, Platform, Image, ActivityIndicator, ScrollView } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import colors from '../utils/colors'
import { fakeOrder } from '../utils/fakeOrder'
// import CountDown from 'react-native-countdown-component'
import { getRemainingCookingTime, toast } from '../utils/utilities'
// import { Icon } from 'react-native-paper'
import { Button, Icon } from 'react-native-elements'
import { scale } from '../utils/scaling'
import OrderDetails from './components/OrderDetails'
import { orderConstants, refundOptions, rejectReasons, rupeeSymbol } from '../utils/constants'
import BottomModal from './components/BottomModal'
import { useOrderApi } from '../Api/useOrderApi'
import LocationView from '../components/LocationView'
import OTPModal from '../components/OTPModal'
import { useNavigation, useRoute } from '@react-navigation/native'
import Loading from '../components/Loading'
import AsyncStorage from '@react-native-async-storage/async-storage'
import ConfirmationDialog from '../components/ConfirmationDialog'
import { AuthContext } from '../Context/AuthProvider'
import CountdownTimer from './components/CountdownTimer'

const { height } = Dimensions.get('window')

const IncomingOrderScreen = ({route}) => {

  let params = route.params;
  const navigation = useNavigation()

  const {
    cancelOrder,
    orderPrepared,
    assignExternalRider,
    deliverOrderExternal,
    getOrderInfo,
    closeNoRiderTicket,
    closeOrderChatTicket,
    noRiderAvailable,
    closeOrderNotAcceptedTicket,
    riderAvailable
  } = useOrderApi()
  const [orderData, setOrderData] = React.useState(route?.params?.orderData)
  const { user, setUser,tickets, setTickets } = useContext(AuthContext);
  const ticketId = route?.params?.ticketId
  const isChat = route?.params?.type === 'chat'
  const [loading, setLoading] = useState(false)
  const [showLocation, setShowLocation] = React.useState(false)
  const [showCloseDialog, setShowCloseDialog] = React.useState(false)
  const [showNoRiderDialog, setShowNoRiderDialog] = React.useState(false)
  const [showOTP, setShowOtp] = React.useState(false)
  const orderId = `${orderData?.orderId}`
  const order = orderData
  const [cancelling, setCancelling] = React.useState(false)
  const [accepting, setAccepting] = React.useState(false)
  const preparationTime = orderData?.preparationTime ?? "0"
  const [loadingAccept, setLoadingAccept] = React.useState(false)
  const [showBottomSheet, setShowBottomSheet] = React.useState(false)
  const [showBRefundSheet, setShowRefundSheet] = React.useState(false)
  const [refundAmount, setRefundAmount] = React.useState(0)
  const [manualRefund, setManualRefund] = React.useState(false)

  const decision = orderData?.acceptedAt + preparationTime

  const totalPrep = getRemainingCookingTime(orderData?.acceptedAt,preparationTime)
  const orderInvalid = orderData?.isCancelled || orderData?.isRefunded || orderData?.isRejected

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


  const handleCancel = (reason) => {
  //  setCancelling(true)
  //   cancelOrder(orderData?._id, reason)
  //   .then((res) => {
  //     if(res){
  //       setOrderData({...orderData, isCancelled: true})
  //     }
  //   }).catch((e) => {
  //     toast('Something went wrong', 'error')
  //   }).finally(() => {
  //     SetCancelling(false)
  //   })
  toast("Cancel can only be done by the restaurant", 'info')
  }

  const prepareOrderFunc = () => {
    // setLoadingAccept(true)
    // orderPrepared(orderData?._id)
    // .then((res) => {
    //   if(res){
    //     setOrderData({...orderData, isPrepared: true})
    //   }
    // }).catch((e) => {
    //   toast('Something went wrong', 'error')
    // }).finally(() => {
    //   setLoadingAccept(false)
    // })
    toast("Prepare can only be done by the restaurant", 'info')
  }

  const handleRiderUnavailable = () => {
    toast('Unavailable not implemented', 'error')
  }

  const handleRefund = () => {
    toast("Refund can only be done by the restaurant", 'info')

  }

  const cancelOrderFunc = () => {
    toast("Cancel can only be done by the restaurant", 'info')
  }

  const handleRiderAvailable = () => {
    setLoading(true)
    riderAvailable({
      orderId: orderData?._id,
    }).then(res => {
      if (res) {
        toast("Rider availability updated", 'success')
        setOrderData({
          ...orderData,
          riderUnavailable: false,

        })
      }
    }).catch(err => {
      toast('Something went wrong', 'error')
    }).finally(() => {
      setLoading(false)
    })
  }


  const handleAssignExternalRider = (otp,deliveryCharge) => {
    setLoading(true)
    assignExternalRider({orderId: orderData?._id, otp, deliveryCharge})
    .then(res => {
      if(res){
        toast("Rider assigned successfully", 'success')
        setOrderData({...orderData, 
          isExternalRider: true,
          isRiderAssigned: true,
          riderUnavailable: false,
          otp: otp,
          orderStatus: orderConstants.ASSIGNED,
          externalDeliveryCharge: deliveryCharge,
        })
      }
    }).catch(res => {
      toast("Failed to update", 'error')
    }).finally(() => {
      setLoading(false)
      setShowOtp(false)
    })
  }
  const handleDeliverExternalOrder = () => {
    setLoading(true)
    deliverOrderExternal({orderId: orderData?._id})
    .then(res => {
      if(res){
        toast("order updated successfully", 'success')
        setOrderData({...orderData, 
          isDelivered:true,
          orderStatus: orderConstants.DELIVERED
        })
      }
    }).catch(res => {
      toast("Failed to update", 'error')
    }).finally(() => {
      setLoading(false)
    })
    setShowOtp(false)
  }


  const refreshOrder = () => {
    setLoading(true)
    getOrderInfo(orderData?._id).then(res => {
      setOrderData(res)
      toast("Order data updated", 'info')
    }).catch(res => {
      toast("Failed to update", 'error')
    }).finally(() => {
      setLoading(false)
    })
  }

  const handleDialogClose = (value) => {
    setShowCloseDialog(false)
    if( value){
      if(isChat){
        closeOrderChatTicket({
          orderId: orderData?._id,
          ticketId
        })
        .then(res => {
          if(res){
            toast("Ticket closed successfully", 'success')
            setUser({...user, orderChat: user?.orderChat?.filter(ticket => ticket?._id !== ticketId)})
            navigation.navigate('Home')
          }else{
            toast("Failed to close ticket", 'error')
          }
        }).catch(e => {
          toast("Failed to close ticket", 'error')
        })
      }else{
        closeOrderNotAcceptedTicket({
          orderId: orderData?._id,
          ticketId
        })
        .then(res => {
          if(res){
            toast("Ticket closed successfully", 'success')
            setUser({...user, orderAcceptance: user?.orderAcceptance?.filter(ticket => ticket?._id !== ticketId)})
            navigation.navigate('Home')
          }else{
            toast("Failed to close ticket", 'error')
          }
        }).catch(e => {
          toast("Failed to close ticket", 'error')
        })
      }

    }

    }


    const handleNoRider = (value) => {
      setShowNoRiderDialog(false)
      if(!value) return
      setLoading(true)
      noRiderAvailable({
        orderId: orderData?._id,
          ticketId
      }).then(res => {
        if(res){
          toast("User Refunded successfully", 'success')
          let newOrderData = {...orderData, isRefunded: true, isCancelled: true, orderStatus: orderConstants.REFUNDED}
          setOrderData(newOrderData)
          // setUser({...user, noRiders: user?.noRiders?.filter(ticket => ticket?._id !== ticketId)})
          // navigation.navigate('Home')
        }else{
          toast("Failed to close ticket", 'error')
        }
      }).catch(e => {
        toast("Failed to close ticket", 'error')
      }).finally(() => {
        setLoading(false)
      })
    }
  

  if(!orderData){
    return (
      <Loading />
    )
  }

  return (
    <View style={{ flex: 1, paddingBottom: scale(10) }}>
      <ConfirmationDialog 
        onClose={handleDialogClose}
        visible={showCloseDialog}
        title="Close Ticket ?"
        icon={<Icon name='close' color={colors.orderUncomplete} />}
        text={`Are you sure you want to close the ticket ?`}
        
      />
      <ConfirmationDialog 
        onClose={handleNoRider}
        visible={showNoRiderDialog}
        title="No Rider ?"
        icon={<Icon name='close' color={colors.orderUncomplete} />}
        text={`Are you sure you want to close the ticket ? This will cancel the order and refund the user`}
        
      />
      <LocationView  modalVisible={showLocation} setModalVisible={setShowLocation} orderData={orderData} />
      <OTPModal modalVisible={showOTP} setModalVisible={setShowOtp} saveOtp={handleAssignExternalRider} />
      <View style={{ height: 0, opacity: 0 }}>
      </View>
      
      <View
        // source={images.bg}
        // resizeMode="cover"
        style={styles.image}
        >
        <View style={{...styles.topContainer, flex: 0.00}}>
         
        </View>
        
        <View style={{...styles.lowerContainer, flex: 1}}>
         
          <ScrollView style={{...styles.scrollView}}>
            <View style={{ alignItems: 'center', marginTop: 20 }}>
              <View style={{ marginBottom: 20 }}>
                {!true && (
                  <Text>
                    You can accept order after the given time{' '}
                  </Text>
                )}
                {/* {orderData?.isPending && (
                  <CountDown
                    until={decision}
                    size={20}
                    timeToShow={['M', 'S']}
                    digitStyle={{ backgroundColor: colors.white }}
                    digitTxtStyle={{
                      color: 'black',
                      fontSize: 35
                    }}
                    timeLabels={{ h: null, m: null, s: null }}
                    showSeparator
                    separatorStyle={{
                      color: 'black'
                    }}
                  />
                )} */}
                {/* {orderData?.isAccepted && (
                  <>
                    <Text textColor="gray" bolder center>
                      Time Left
                    </Text>
                    <CountDown
                      until={totalPrep}
                      size={20}
                      timeToShow={['H', 'M', 'S']}
                      digitStyle={{ backgroundColor: colors.white }}
                      digitTxtStyle={{
                        color: 'black',
                        fontSize: 35
                      }}
                      timeLabels={{ h: null, m: null, s: null }}
                      showSeparator
                      separatorStyle={{
                        color: 'black'
                      }}
                    />
                  </>
                )} */}
               
              </View>
              <Button
                    title={cancelling ? <ActivityIndicator color={colors.orderUncomplete} /> : "Close"}
                    // icon={<Icon name='cancel' color={'red'} />}
                    iconRight
                    icon={<Icon name='close' color={colors.orderUncomplete} />}
                    buttonStyle={{
                      borderColor: colors.orderUncomplete,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      // padding: 15,
                      // marginTop: scale(10),
                      width: '90%',
                      alignSelf: 'flex-end',
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.orderUncomplete,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: '30%',
                      alignSelf: 'flex-end',
                      marginRight: scale(10),
                      marginTop: scale(-20)
                    }}
                    onPress={() => setShowCloseDialog(true)}
                  />
              <View style={{...styles.borderContainer, flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                  <Text style={{fontWeight: 700, fontSize: scale(20)}} >
                    Order : 
                  </Text>
                  <Text style={{fontWeight: 700, fontSize: scale(22)}} >
                  {' '}{orderId?.slice(0,orderId?.length - 4)}{' '}
                  </Text>
                  <Text   style={{backgroundColor: colors.darkgreen, color: 'white', padding: scale(5), borderRadius: scale(10), fontWeight: 700, fontSize: scale(30)}}>
                   {orderId?.slice(orderId?.length - 4)}
                  </Text>
                  <Button
                  onPress={() => refreshOrder()}
                  titleStyle={{ color: colors.white }}
                  title={loading ? <ActivityIndicator color={colors.black}/> : ""}
                  icon={<Icon name="refresh" type="font-awesome" color={colors.white} size={loading ? 0.1: 30} />}
                  buttonStyle={{
                    backgroundColor: colors.primary,
                    borderRadius: scale(10),
                    marginLeft: scale(10),
                    
                  }}
                />
                </View>

                
                <View style={{flexDirection: 'row', marginTop: scale(-20), justifyContent: 'center', alignItems: 'center', flex: 1, width: '100%'}}>
                {orderData?.isAccepted && (
                  <>
                    <Text textColor="gray" bolder center>
                      Time Left
                    </Text>
                    <CountdownTimer 
                      minutes={totalPrep/60}
                      blinkOnFinish={true}
                      alertMinutes={10}
                      onComplete={() => {
                      }}
                    />
                  </>
                )}
                  </View>
                <View style={{flexDirection: 'row', justifyContent: 'space-around', flex: 1, width: '100%'}}>
                <Button
                    title="Chat"
                    icon={<Icon name='message' style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.primary,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '40%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      if(route?.params?.firstScreen){

                        navigation.navigate('Room' , { _id: orderData?.orderId, id: orderData?.id, orderNumber: orderData?.orderId, title: orderData?.title })
                      }else{
                        navigation.goBack()
                      }
                    }}
                  />
                <Button
                    title="Show Locations"
                    icon={<Icon name='location-pin' style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.primary,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '45%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      // navigation.goBack()
                      setShowLocation(true)
                    }}
                  />
                  </View>
                  <View style={{flexDirection: 'row', justifyContent: 'space-around', flex: 1, width: '100%'}}>
                {orderData?.riderUnavailable && !orderInvalid ? <Button
                    title="Rider Available"
                    icon={<Icon name='directions-bike' style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.primary,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '45%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      // navigation.goBack()
                      handleRiderAvailable()
                    }}
                  /> : null}
                {!orderData?.riderUnavailable && !orderData?.isRiderAssigned && !orderInvalid ? <Button
                    title="Assign Rider"
                    icon={<Icon name='directions-bike' style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.primary,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '45%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      // navigation.goBack()
                      setShowOtp(true)
                    }}
                  /> : null}
                {!orderData?.isRiderAssigned && !orderInvalid ? <Button
                    title="Mark No Rider"
                    icon={<Icon name="close-circle-outline"
                    type="material-community" style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.orderUncomplete,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '45%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      // navigation.goBack()
                      setShowNoRiderDialog(true)
                    }}
                  /> : null}
                  </View>
                {orderData?.isExternalRider ? <Button
                    title="Deliver order"
                    icon={<Icon name='directions-bike' style={{marginLeft: scale(20)}} color={'white'} />}
                    iconRight
                    // icon={'message'}
                   
                    buttonStyle={{
                      backgroundColor: colors.primary,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'white', fontWeight: '500' }}
                    containerStyle={{
                      width: '45%',
                      marginVertical: 10,
                       justifyContent: 'space-between'
                    }}
                    onPress={() => {
                      // displayBasicNotification()
                      // navigation.goBack()
                      // setShowOtp(true)
                      handleDeliverExternalOrder()
                    }}
                  /> : null}
                <View style={{flexDirection: 'row', justifyContent: 'space-between',  alignItems: 'center'}}>
                {!orderInvalid && !orderData?.isDelivered  && (
                <>
                  <Button
                    title={cancelling ? <ActivityIndicator color={colors.orderUncomplete} /> : "Reject"}
                    // icon={<Icon name='cancel' color={'red'} />}
                    iconRight
                    buttonStyle={{
                      borderColor: colors.orderUncomplete,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      padding: 15,
                      marginTop: scale(10),
                      width: '90%',
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.orderUncomplete,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: '48%',
                    }}
                    onPress={handleCancel}
                  />
                </>
              )}
                  
              {orderData?.isPending && !orderData?.isAccepted && (
                <>
                  

                  <Button
                    title="Accept"
                    // icon={<Icon name='check' color={'black'} />}
                    loading={loadingAccept}
                    iconRight
                    buttonStyle={{
                      backgroundColor: colors.green,
                      borderColor: colors.darkgreen,
                      borderRadius: 10,
                      padding: 18,
                    }}
                    titleStyle={{ color: 'black', fontWeight: '500' }}
                    containerStyle={{
                      width: '48%',
                      marginVertical: 10
                    }}
                    onPress={() => toast('Only Restaurant can accept the order', 'info')}
                  />
                  {/* <OverlayComponent
                    visible={overlayVisible}
                    toggle={toggleOverlay}
                    order={order}
                    print={print}
                    navigation={navigation}
                  /> */}
                </>
                )}
                {orderData?.isAccepted && !orderData?.isPrepared && !orderInvalid &&(
                  <>
                    <Button
                      title="Prepared"
                      buttonStyle={{
                        backgroundColor: colors.green,
                        borderColor: colors.darkgreen,
                        borderWidth: 1.5,
                        borderRadius: 10,
                        padding: 15,
                        width: '90%',
                      }}
                      // loading={loadingPrepared}
                      titleStyle={{
                        color: 'black',
                        fontWeight: '500'
                      }}
                      containerStyle={{
                        width: '48%',
                        marginVertical: 10
                      }}
                      onPress={prepareOrderFunc}
                    />
                  </>
                )}

                {orderData?.isPrepared && !orderData?.isPickedUp && !orderData?.isDelivered && !orderInvalid && (
                  <>
                    {/* <Button
                    title="Accept & Print"
                    buttonStyle={{
                      backgroundColor: colors.green,
                      borderRadius: 10,
                      padding: 15
                    }}
                    titleStyle={{ color: 'black', fontWeight: '500' }}
                    containerStyle={{
                      width: 250
                    }}
                    onPress={togglePrintOverlay}
                  /> */}

                    <Button
                      title="Rider Unavailable"
                      icon={<Icon name='warning' color={'black'} />}
                      iconRight
                      buttonStyle={{
                        backgroundColor: colors.green,
                        borderColor: colors.darkgreen,
                        borderRadius: 10,
                        padding: 18,
                      }}
                      titleStyle={{ color: 'black', fontWeight: '500' }}
                      containerStyle={{
                        width: '48%',
                        marginVertical: 10
                      }}
                      onPress={handleRiderUnavailable}
                    />
                  </>
                )}

              </View>
                 
                  <View
                    style={{
                      // backgroundColor: 'red',
                      width: '90%',
                    alignItems: 'center',
                    marginVertical: scale(10),
                    borderColor:  colors.darkgreen,
                    padding: scale(10),
                    borderWidth: scale(2),
                    borderRadius: scale(10),
                    flexDirection: 'row',
                    justifyContent: 'center'
                  }}
                >
                  <Text style={{fontWeight: 700, fontSize: scale(25), color: colors.darkgreen}}  textColor={ colors.darkgreen} bold>
                    { orderData?.isDelivered ? "Delivered" :
                      orderData?.isRejected ? "Rejected" :
                      orderData?.isRefunded ? "Refunded" :
                      orderData?.isCancelled? "Cancelled" :
                      orderData?.isPickedUp ? "Picked Up" :  
                      orderData?.isPrepared ? "Prepared" :
                      orderData?.isAccepted ? "Accepted" :
                      orderData?.isPending ? "Pending" :
                      "Status Unknown"
                     
                    }
                  </Text>
                  <Icon 
                  name={orderData?.isPending? 'clock' : 'check-circle' }
                  style={{marginLeft: scale(10)}}  
                  size={scale(25)} 
                  type='material-community'
                  color={ colors.darkgreen } />
                </View>
              
            </View>
            <View style={{
                    width: '100%'
            }}>
              {orderData?.isRiderAssigned ? <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: scale(10) }}>
                <Icon name='check-circle' style={{ marginRight: scale(10) }} size={scale(25)} color={colors.darkgreen} />
                <Text style={{fontWeight: 700, fontSize: scale(25)}} >Rider assigned</Text>
              </View>:
              orderData?.isPrepared ?
               <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: scale(10) }}>
               <Icon name='warning' style={{ marginRight: scale(10) }} size={scale(25)} color={'red'} />
               <Text H3>Rider not yet assigned</Text>
             </View> : null
              
            }
              <OrderDetails orderData={orderData}  />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>

                {!orderData?.isRefunded ?  <View style={{ alignItems: "center"}}>
                  <Button
                    title={`Refund ${rupeeSymbol}`}
                    // icon={<Icon name='cancel' color={'red'} />}
                    iconRight
                    buttonStyle={{
                      borderColor: colors.orderUncomplete,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      padding: 15,
                      marginVertical: scale(10)
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.orderUncomplete,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: scale(120),
                    }}
                    onPress={handleRefund}
                  />
                </View> : null}
                  <View style={{ alignItems: "center"}}>
                  <Button
                    title="Report"
                    icon={<Icon name='warning' color={colors.nonveg} />}
                    iconRight
                    buttonStyle={{
                      borderColor: colors.nonveg,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      padding: 15,
                      marginVertical: scale(10)
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.nonveg,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: scale(120),
                    }}
                    onPress={() => navigation.navigate('OrderReport',{orderData})}
                  />
                </View> 
                
                </View>
          </ScrollView>
        </View>
      </View>
      <BottomModal
        listData={rejectReasons}
        handleChange={cancelOrderFunc}
        labelText={"Select a reason"}
        open={showBottomSheet}
        setOpen={setShowBottomSheet}
        customComponent={null}
        closeOnSelect={false}
        
      />
      <BottomModal
        listData={refundOptions}
        handleChange={handleRefund}
        labelText={"Select refund"}
        open={showBRefundSheet}
        setOpen={setShowRefundSheet}
        closeOnSelect={false}
        customComponent={
          manualRefund ?
          <View style={{
            flex: 1,
            // backgroundColor: 'red'
            justifyContent: 'center',
            marginTop: scale(20)
          }}>
            <OutlinedTextField
              label={'Enter Refund amount'}
              keyboardType='number-pad'
              onChangeText={(text) => setRefundAmount(text)}
              value={refundAmount ? `${refundAmount}` : ""}
              multiline={false}
              error= {orderData?.orderAmount < refundAmount ?'Refund cannot be more than order total' : null}
            />
            <Button
              title="Ok"
              buttonStyle={{
                backgroundColor: colors.green,
                borderColor: colors.darkgreen,
                borderWidth: 1.5,
                borderRadius: 10,
                padding: 15
              }}
              titleStyle={{
                color: 'black',
                fontWeight: '500'
              }}
              containerStyle={{
                width: '48%',
                marginVertical: 10,
                alignSelf: 'flex-end'
              }}
            onPress={() => handleRefund('manual')(refundAmount)}
            />
          </View> :null
        }
      />
    </View>
  )
}

export default IncomingOrderScreen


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
    backgroundColor: '#ffff'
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
  }
})