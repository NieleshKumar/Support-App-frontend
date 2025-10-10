import React, { useContext } from 'react';
import { Alert } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { Button, IconButton, Text } from 'react-native-paper';
import HomeScreen from '../screens/HomeScreen';
import AddRoomScreen from '../screens/AddRoomScreen';
import RoomScreen from '../screens/RoomScreen';
import { AuthContext } from '../Context/AuthProvider';
import { useAuthApi } from '../Api/useAuthApi';
import colors from '../utils/colors';
import OrderScreen from '../screens/OrderScreen';
import NoRiderScreen from '../screens/NoRiderScreen';
import ChatNeededScreen from '../screens/ChatNeededScreen';
import SearchScreen from '../screens/SearchScreen';
import OrderAcceptanceScreen from '../screens/OrderAcceptanceScreen';
import IncomingOrderScreen from '../screens/IncomingOrderScreen';

const ChatAppStack = createStackNavigator();
const ModalStack = createStackNavigator();

/**
 * All chat app related screens
 */

function ChatApp({ navigation }) {

  const { logout } = useAuthApi()

  return (
    <ChatAppStack.Navigator
    initialRouteName='Home'
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6646ee'
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontSize: 22
        }
      }}
    >
      <ChatAppStack.Screen
        name='Home'
        component={HomeScreen}
        options={({ navigation }) => ({

          headerRight: () => (
            <IconButton
              icon='power'
              size={28}
              color='white'
              iconColor='#ffffff'
              onPress={() => logout()}
            />
          )
        })}
      />
      <ChatAppStack.Screen
        name='search'
        component={SearchScreen}
        options={({ navigation }) => ({

          headerRight: () => (
            <IconButton
              icon='power'
              size={28}
              color='white'
              iconColor='#ffffff'
              onPress={() => logout()}
            />
          )
        })}
      />
      <ChatAppStack.Screen
        name='Room'
        component={RoomScreen}
        options={({ route, navigation }) => ({
          title: route.params.title,
          headerRight: () => (
            <Button
              mode='contained'
              contentStyle={{ backgroundColor: 'white' }}
              labelStyle={{ color: colors.primary }}
              style={{ marginRight: 10, backgroundColor: 'red' }}
              onPress={() =>
                navigation.navigate('Order', { ...route?.params, type: 'chat' })
              }
            >
              View order
            </Button>
          ),
        })}
      />
      <ChatAppStack.Screen
        name='NoRider'
        component={NoRiderScreen}
        options={({ route, navigation }) => ({
          headerShown: false,
          title: route?.params?.title,
          
        })}
      />
      <ChatAppStack.Screen
        name='ChatNeededScreen'
        component={ChatNeededScreen}
        options={({ route, navigation }) => ({
          headerShown: false,
          title: route?.params?.title,
          
        })}
      />
      <ChatAppStack.Screen
        name='OrderAcceptanceScreen'
        component={OrderAcceptanceScreen}
        options={({ route, navigation }) => ({
          headerShown: false,
          title: route?.params?.title,
          
        })}
      />
      <ChatAppStack.Screen
        name='Order'
        component={OrderScreen}
        options={({ route, navigation }) => ({
          title: route.params.title,
          headerRight: () => (
            <Button
              mode='contained'
              contentStyle={{ backgroundColor: 'white' }}
              labelStyle={{ color: colors.primary }}
              background={'white'}
              style={{ marginRight: 10, backgroundColor: 'red' }}
              onPress={() => navigation.navigate('Order', { thread: route })}
            >
              View order
            </Button>
          ),

        })}
      />
      <ChatAppStack.Screen
        name='IncomingOrderScreen'
        component={IncomingOrderScreen}
        options={({ route, navigation }) => ({
          title: route.params.title,
          headerRight: () => (
            <Button
              mode='contained'
              contentStyle={{ backgroundColor: 'white' }}
              labelStyle={{ color: colors.primary }}
              background={'white'}
              style={{ marginRight: 10, backgroundColor: 'red' }}
              onPress={() => navigation.navigate('IncomingOrderScreen', { thread: route })}
            >
              View order
            </Button>
          ),

        })}
      />
    </ChatAppStack.Navigator>
  );
}

export default function HomeStack() {
  return (
    <ModalStack.Navigator mode='modal' headerMode='none' screenOptions={{ headerShown: false }}>
      <ModalStack.Screen name='ChatApp' component={ChatApp} />
      <ModalStack.Screen name='AddRoom' component={AddRoomScreen} />
      <ModalStack.Screen name='Order' component={OrderScreen} options={{
        headerShown: true,
      }} />
    </ModalStack.Navigator>
  );
}
