import { Button, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useMemo, useState } from 'react'
import {  ActivityIndicator, Divider, Icon, List, Searchbar } from 'react-native-paper'
import { AuthContext } from '../Context/AuthProvider';
import { useOrderApi } from '../Api/useOrderApi';
import { toast } from '../utils/utilities';
import { FlatList } from 'react-native-gesture-handler';
import { EFFECTS } from '../utils/constants';
import colors from '../utils/colors';
import { scale } from '../utils/scaling';

const SearchScreen = ({navigation}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [loading, setLoading] = useState(false);
  const { user, setUser, chatMessages, setChatMessages, setChatRooms, chatRooms, tickets, setTickets,
    activeTab, setActiveTab
  
  } = useContext(AuthContext);
  const { getOrderInfo,getOrderInfoByNumber } = useOrderApi()

  const orderTickets = useMemo(() => {
    let orders = []
    tickets?.assignedTickets?.forEach(ticket => {
      orders.push(ticket)
    })
    tickets?.unassignedTickets?.forEach(ticket => {
      orders.push(ticket)
    })
    tickets?.externalTickets?.forEach(ticket => {
      orders.push(ticket)
    })
    return orders
  }, [tickets])

  let searchTickets = useMemo(() => {
    if(!searchQuery){
      return orderTickets
    }
    let orders = []
    orderTickets?.forEach(ticket => {
      if(`${ticket?.orderNumber}`?.includes(searchQuery)){
        orders.push(ticket)
      }
    })
    return orders
  }, [searchQuery, orderTickets])

  const handleSearchSubmit = () => {
    if(searchQuery?.length !== 13 || isNaN(searchQuery)){
      toast('Please enter valid order number', 'error')
      return
    }
    setLoading(true);
    getOrderInfoByNumber(searchQuery).then(res => {
      setTickets({
        ...(tickets ?? {}),
        externalTickets: [...(tickets?.externalTickets ?? []), res]
      })
      setLoading(false)
    }).catch(err => {
      toast('Something went wrong', 'error')
    }).finally(() => {
      setLoading(false)
    })
  }

  const handleChangeText = (text) => {
    setSearchQuery(text)
  }

  const handleGetTickets = () => {
    
  }


  return (
    <View style={styles.container}>
      <Searchbar
          placeholder="Search"
          onChangeText={handleChangeText}
          autoFocus
          keyboardType='numeric'
          clearButtonMode='always'
          onSubmitEditing={handleSearchSubmit}
          // onBlur={handleSearchSubmit}
          value={searchQuery}
          onFocus={() => navigation.navigate('search')}
          
        />
        <FlatList
          data={searchTickets}
          keyExtractor={item => item?._id ?? `${Math.random()}`}
          // refreshControl={<RefreshControl onRefresh={handleGetTickets} />}
          ItemSeparatorComponent={() => <Divider />}
          ListEmptyComponent={() => (

            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: scale(100) }}>
              {/* <Text style={{ fontSize: scale(20), fontWeight: 'bold', marginBottom: scale(10) }}>No support tickets found</Text> */}
              {!loading ? <Button
                title='Get tickets'
                type='outline'
                style={{ marginBottom: scale(20), backgroundColor: colors.primary }}
                titleStyle={{ color: colors.primary }}
                icon={<Icon name='refresh' style={{ marginLeft: scale(20) }} color={colors.primary} />}
                iconRight
                onPress={handleGetTickets}
              /> : 
              <ActivityIndicator size="large" color={colors.primary} />
              }
            </View>
          )}
          renderItem={({ item }) => {
            let orderId = `${item?.orderNumber}` ?? ''
            return (
              <TouchableOpacity
                onPress={() => navigation.navigate(item?.type === 'orderChat' ? 'Room' : 'Order', { _id: item?.orderId, id: item?.id, orderNumber: item?.orderId, title: item?.title, ticketId:item?._id, firstScreen: true })}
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
                      <Text style={{ fontSize: scale(14), alignSelf: 'center', fontWeight: 700, marginLeft: scale(10) }}>
                       {'     '}({item?.type === 'orderChat' ? 'Order Chat' :item?.type === 'noRider' ?  'No Rider' : "No report"})
                    </Text>
                    </>
                  }
                  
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
    </View>
  )
}

export default SearchScreen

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
})