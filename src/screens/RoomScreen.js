import React, { useContext, useEffect, useState } from 'react'
import { ActivityIndicator, Image, Platform, View, AppState, Text } from 'react-native'
import { GiftedChat, Bubble, Send, InputToolbar, Composer } from 'react-native-gifted-chat'
import { useChatScreen } from './useChatScreen'
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import styles from './styles'
// import { colors, scale } from '../../utilities'
import ImagePicker from 'react-native-image-crop-picker';
import colors from '../utils/colors'
import { scale } from '../utils/scaling'
import { AuthContext } from '../Context/AuthProvider'
import { Icon } from 'react-native-elements'
// import colors from '../../utilities/colors'

const ChatScreen = ({ navigation, route }) => {
  const [appState, setAppState] = useState(AppState.currentState);
  const {
    messages = [],
    setMessages=() => {},
    onSend = () => {},
    image = null,
    setImage = () => {},
    inputMessage = null,
    setInputMessage = () => {},
    profile = null,
    orderChats = {},
    getChats
  } = useChatScreen({ navigation, route })
  const { user:userData } = useContext(AuthContext)
  const { _id: orderId, orderNumber } = route.params
  const [showDialog, setShowDialog] = React.useState(true)
  // const orderId = '65e46486870eb461e752f9f0'
  // const imagePath = images.bowl

  const filterImages = src => {
    setImage(image.filter(item => item !== src))
  }

  useEffect(() => {
    if(!Object.keys(orderChats)?.includes(orderId)){
      getChats({orderId})
    }
  },[])


  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        getChats({orderId})
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [appState]);

  useEffect(() => {
    if(Object.keys(orderChats)?.includes(orderId)){
      setMessages(orderChats?.[orderId])
    }
  },[orderChats])

  const renderAccessory = props => {
    return (
      <View style={styles.rowDisplay}>
        {image.map(item => (
          <View key={item.uri} style={styles.accessoryContainer}>
            <Image source={{ uri: item }} style={styles.accessoryImg} />
            <Icon
              onPress={() => filterImages(item)}
              name="circle-with-cross"
              type="entypo"
              size={18}
              style={styles.accessoryIcon}
              color="black"
            />
          </View>
        ))}
      </View>
    )
  }

  const renderSend = props => {
    return (
      <Send {...props} sendButtonProps={{ ...props, onPress: onSend }}>
        <View>
          <Icon
            name="send"
            type="ionicon"
            size={30}
            color={colors.darkgreen}
            style={styles.sendIcon}
          />
        </View>
      </Send>
    )
  }

  const renderChatEmpty = props => {
    return (
      <View>
        {/* <Text
          style={styles.emptyChat}
          textColor={colors.fontSecondColor}
          H3>
          Lets chat with your rider
        </Text> */}
      </View>
    )
  }

  const renderBubble = props => {
    let userType = props?.currentMessage?.user?.type
    return (
      <Bubble
        {...props}
        textStyle={{
          right: {
            color: colors.white
          },
          left: {
            color: 'black'
          }
        }}
        wrapperStyle={{
          right: styles.bubbleRight,
          left: userType === 'rider' ? styles.bubbleLeftRider : styles.bubbleLeftCustomer
        }}
        usernameStyle={{ color: colors.fontSecondColor }}
      />
    )
  }

  const scrollToBottomComponent = () => {
    return (
      <FontAwesome name="angle-double-down" size={22} color={colors.primary} />
    )
  }
  const pickImage = async () => {
    try {
        ImagePicker.openPicker({
            width: 300,
            height: 300,
            cropping: true,
            includeBase64: true
          }).then(async image => {
            if (!image.canceled) {
               
              const message = {
                _id: Math.random().toString(36).substring(7),
                image: `data:*;base64,${image.data}`,
                createdAt: new Date().valueOf(),
                user: {
                  _id: userData?._id,
                  name : userData?.name ?? `cs-${userData?._id}`,
                },
              };
               onSend({message, orderId})
            } else {
                alert('You did not select any image.');
            }
          });

    } catch (error) {

    }

};

  
  const renderComposer = props => (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Composer {...props} />
      <Icon
            name="attach"
            size={30}
            type="ionicon"
            onPress={pickImage}
            color={colors.darkgreen}
            style={styles.sendIcon}
          />
          <Icon
            onPress={() => onSend({orderId})}
            name="send"
            type="ionicon"
            size={30}
            color={colors.darkgreen}
            style={styles.sendIcon}
          />
    </View>
  );

  const filteredMessages = messages?.filter(message => message)?.map(message => {

    let newMsg = message
    newMsg['_id'] = Math.random().toString(36).substring(7)
    return newMsg
  })?.sort((a,b) =>  b?.createdAt- a?.createdAt )

  // console.log(Object.keys(filteredMessages?.[0] ?? {}))


  const renderCustomMessage = (props) => {
    const { currentMessage } = props;

    const message = currentMessage;

    let isCustomer = message?.user?.type === 'customer' || message?.user?.type === 'user'
    let isRider = message?.user?.type === 'rider'
    let isRestaurant = message?.user?.type === 'restaurant'
    let isSupport = message?.user?.type === 'support'

    let userName = `${message?.user?.type?.[0]?.toUpperCase()}${message?.user?.type?.slice(1)}`
    if(isSupport){
      userName = 'You'
    }

    return (
      <View style={{
        backgroundColor: isCustomer ? colors.customerColor : isRider ? colors.riderColor : isRestaurant ? colors.restaurantColor : colors.supportColor,
        borderRadius: scale(15),
        borderBottomRightRadius: isSupport ? 0 : scale(15),
        borderBottomLeftRadius: !isSupport ? 0 : scale(15),
        minWidth: scale(100),
        maxWidth: scale(200),
        padding: scale(10),
        marginVertical: scale(5),
        alignSelf: isSupport ? 'flex-end' : 'flex-start',
        marginRight: isSupport ? scale(10) : 0,
        marginLeft: !isSupport ? scale(10) : 0
      }}>
        <Text style={[{ fontWeight: 'bold', fontSize: scale(15), color: isSupport || isCustomer ? colors.white : colors.black, marginBottom: scale(5)}]}>{userName}</Text>
        <Text style={[{ fontSize: scale(15), color: isSupport || isCustomer ? colors.white : colors.black}]}>{message?.text}</Text>
      </View>
    )
  };

  return (
    <View style={{
      flex: 1,
      // marginBottom: scale(65)
    }}>
      {/* <BackButton key={'chat'}/> */}
      
    <GiftedChat
      messages={filteredMessages}
      user={{
        _id: userData?._id
      }}
      renderBubble={renderBubble}
      // renderSend={renderSend}
      scrollToBottom
      scrollToBottomComponent={scrollToBottomComponent}
      renderAvatar={null}
      renderUsernameOnMessage
      renderChatEmpty={renderChatEmpty}
      inverted={Platform.OS !== 'web' || messages.length === 0}
      timeTextStyle={{
        left: { color: colors.fontMainColor },
        right: { color: colors.horizontalLine }
      }}
      // actionSheet={}
      // renderActions={handleAttachmentPress}
      // renderInputToolbar={renderInputToolbar}
      onSend={onSend}
      renderComposer={renderComposer}
      alwaysShowSend
      placeholder="Message"
      textInputStyle={{ paddingTop: 10 }}
      renderAccessory={image.length > 0 ? renderAccessory : null}
      text={inputMessage}
      onInputTextChanged={m => setInputMessage(m)}
      renderMessage={renderCustomMessage}
    />
    </View>
  )
}

export default ChatScreen
