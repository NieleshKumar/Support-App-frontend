import React, { useContext } from 'react'
import { View, Text, Linking, StyleSheet } from 'react-native'
// import { Text } from '..'
import { Button } from 'react-native-elements'
import colors from '../../utils/colors'
import { scale } from '../../utils/scaling'
import { rupeeSymbol } from '../../utils/constants'
import { roundNumber } from '../../../utilities/commonUtilities'

export default function OrderDetails({ orderData }) {
  const { orderId, user, deliveryAddress } = orderData

  const callCustomer = () => {
    Linking.openURL(`tel:${orderData?.user?.contactNumber}`)
  }

  const callRider = () => {
    Linking.openURL(`tel:${orderData?.rider?.phoneNumber}`)
  }

  const callRestaurant = () => {
    Linking.openURL(`tel:${orderData?.restaurantId?.phoneNumber}`)
  }

  return (
    <View style={{ flex: 1 }}>
      <View>
        <Text style={{fontWeight: 700, fontSize: scale(25), textAlign: 'center'}} >
          Total Items : {orderData?.items?.length}
        </Text>
      </View>
      <OrderItems orderData={orderData} />
      <View style={styles.cardContainer}>
        <View style={styles.row}>
          <Text style={styles.heading}>Order No.</Text>
          <Text style={styles.text} selectable>
            {orderId}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.heading}>Email</Text>
          <Text style={styles.text} selectable>
            {user?.email}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.heading}>Contact</Text>
          <Text style={styles.text} selectable>
            {user?.phone}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.heading}>Address</Text>
          <Text style={styles.text} selectable>
            {deliveryAddress?.deliveryAddress}
          </Text>
        </View>
        <View style={[styles.row, { 
          justifyContent: orderData?.user?.phone?.length && orderData?.rider?.phoneNumber?.length ? 'space-evenly': 'center', 
          alignItems: 'center', 
          }]}>
          {orderData?.user?.phone?.length ? <Button
            title="Call customer"
            buttonStyle={{
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              borderWidth: 1.5,
              borderRadius: 10,
              padding: 15
            }}
            titleStyle={{
              color: 'white',
              fontWeight: '500'
            }}
            containerStyle={{
              width: '48%',
              marginVertical: 10
            }}
            onPress={callCustomer}
          /> : null}
          {orderData?.rider?.phoneNumber?.length ? <Button
            title="Call rider"
            buttonStyle={{
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              borderWidth: 1.5,
              borderRadius: 10,
              padding: 15
            }}
            titleStyle={{
              color: 'white',
              fontWeight: '500'
            }}
            containerStyle={{
              width: '48%',
              marginVertical: 10
            }}
            onPress={callRider}
          /> : null}
        </View>
        <View style={[styles.row, {alignItems: 'center',
        justifyContent:  'center',
          
        }]}
        >
          {orderData?.restaurantId?.phoneNumber?.length ? <Button
            title="Call Restaurant"
            buttonStyle={{
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              alignSelf: 'center',
              borderWidth: 1.5,
              borderRadius: 10,
              padding: 15
            }}
            titleStyle={{
              color: 'white',
              fontWeight: '500'
            }}
            containerStyle={{
              width: '48%',
              marginVertical: 10
            }}
            onPress={callRestaurant}
          /> : null}
          </View>
      </View>

    </View>
  )
}
export function OrderItems({ orderData }) {

  const items = orderData?.items
  const orderAmount = orderData?.orderAmount
  const tipping = orderData?.tipping
  const deliveryCharges = orderData?.deliveryCharges
  let subTotal = orderData?.billBreakDown?.foodTotal
  const ItemQuantity = ({ title, quantity, variant = null, item }) => {
    
    
    let addOnType = item?.addOns?.type
    let addOns = []
    const extraParcelCharge = item?.extraParcelCharge ?? item?.itemData?.extraParcelCharge ?? 0
    
    if(addOnType === 'variant'){
      item?.addOns?.selectedVariants?.forEach((val, index) => {
      addOns.push(item?.itemData?.variant?.[val])
      })
    }else if(addOnType === 'ingredients'){
      addOns = item?.addOns?.selectedIngredients?.map((val, gIndex) => {
        let setAddon = []
        val?.forEach((val, iIndex) => {
          let data = item?.itemData?.ingredientGroups?.[gIndex]?.ingredients?.[val]
          if(data){
            setAddon.push(data)
          }
        })
        return setAddon
      })
    }else if(addOnType === 'combos'){
      addOns = item?.addOns?.selectedCombos?.map((val, gIndex) => {
        let setAddon = []
        val?.forEach((val, iIndex) => {
          let data = item?.itemData?.comboGroups?.[gIndex]?.combos?.[val]
          if(data){
            setAddon.push(data)
          }
        })
        return setAddon
      })

    }
    return (
      <View style={{borderBottomWidth: scale(0.5),padding: scale(5)}}>
      <View style={[styles.itemRowBar, {borderBottomWidth: 0}]}>
        <Text
        style={{flex: 0.75}}
          H4
          numberOfLines={2}
          ellipsizeMode={'tail'}
          textColor={colors.fontMainColor}
          bold>
          {`${title}`}
        </Text>
        <Text
          bold>{`x${quantity}`}</Text>
        <Text H6>{variant?.price ? `${rupeeSymbol}${roundNumber(variant?.price)}` : roundNumber(item?.price)}</Text>
      </View>
      {extraParcelCharge ?  <View style={[styles.itemRowBar, {borderBottomWidth: 0}]}>
        <Text
        style={{flex: 0.75}}
          H5
          numberOfLines={2}
          ellipsizeMode={'tail'}
          textColor={colors.fontMainColor}
          >
          {`(Parcel Charges)`}
        </Text>
        <Text
          bold>{`x${quantity}`}</Text>
        <Text H6>{variant?.price ? `${rupeeSymbol}${roundNumber(extraParcelCharge)}` : roundNumber(extraParcelCharge)}</Text>
      </View> : null}
        {addOns?.length &&

        addOnType === 'variant' ? addOns?.map((addOn, index) => {

          return (
            <View key={index} style={[styles.itemRowBar, {borderBottomWidth: 0, marginLeft: scale(10)}]}>
              <Text
              numberOfLines={2}
              ellipsizeMode={'tail'}
                H5
                style={{flex: 0.75}}
                textColor={colors.fontMainColor}
                bold>
                {`(variant : ${addOn?.name})`}
              </Text>
              {/* <Text
                bold>{`x${1}`}</Text>
              <Text H6>{addOn?.price ? `${rupeeSymbol}${addOn?.price}` : item?.price}</Text> */}
            </View>
          )
        }):

          addOns?.map((addOnGroup, gIndex) => {
            return(
              <View style={{marginLeft: scale(10)}}>
              <Text H5 bold>set {gIndex +  1} : </Text>
              {
                addOnGroup?.map((addOn,aIndex) => {
                  return (
                    <View key={aIndex} style={[styles.itemRowBar, {borderBottomWidth: 0}]}>
                    <Text
                    numberOfLines={2}
                    ellipsizeMode={'tail'}
                      body3
                      style={{flex: 0.75}}
                      textColor={colors.fontMainColor}
                      bold>
                      {`${addOn?.name}`}
                    </Text>
                    <Text
                      bold>{`x${1}`}</Text>
                    <Text H6>{addOn?.price ? `${rupeeSymbol}${roundNumber(addOn?.price)}` : roundNumber(item?.price)}</Text>
                  </View>
                  )
                })
              }
              </View>
            )
             
          })}
      </View>
      )
  }

  return (
    <View style={[styles.cardContainer, { marginTop: 30, marginBottom: 45 }]}>
      {items &&
        items.map((item, index) => {
          let itemData = item
          let variant = itemData?.variant?.[itemData?.variantIndex]
          let addOns = itemData?.addOns
          return (
            <ItemQuantity
              title={itemData?.name ?? itemData?.itemData?.name}
              quantity={itemData?.qty}
              key={index}
              item={item}
              variant={variant} 
              addOns={addOns}
              />
          )
        })}
      <View style={{
        marginVertical: scale(10),
        // borderWidth: scale(1),
        borderColor: 'rgba(0,0,0,0.5)',
        padding: scale(5),
        borderTopWidth: scale(1),
        borderBottomWidth: scale(1)
      }}>
        <Text H5 bold>
          Cooking Instructions:
        </Text>
        <Text H5 style={{
          marginTop: scale(10)
        }}>
          {orderData?.cookingInstructions}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Subtotal
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(subTotal)}`}
        </Text>
      </View>

      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Tip
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(tipping)}`}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          CGST
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${Number(orderData?.billBreakDown?.gst?.CGST ?? 0).toFixed(2)}`}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          SGST
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${Number(orderData?.billBreakDown?.gst?.SGST ?? 0).toFixed(2)}`}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Delivery Charges
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(deliveryCharges)}`}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Discount Amount
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(orderData?.billBreakDown?.appliedDiscount)}`}
        </Text>
      </View>

      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          ({roundNumber(orderData?.billBreakDown?.discountPromo)})
        </Text>
        
      </View>
      {orderData?.billBreakDown?.restOrderManagementCharges ? <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Order management Charges
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(orderData?.billBreakDown?.restOrderManagementCharges)}`}
        </Text>
      </View> : null}
      <View style={styles.itemRow}>
        <Text
          H6
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          Amount paid by customer
        </Text>
        <Text bold style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(orderData?.billBreakDown?.orderAmount)}`}
        </Text>
      </View>



      <View style={[styles.itemRow, { marginTop: 30 }]}>
        <Text
          H4
          textColor={colors.fontSecondColor}
          bolder
          style={styles.itemHeading}>
          Restaurant Share
        </Text>
        <Text bolder H4 style={styles.itemText}>
          {`${rupeeSymbol}${roundNumber(orderData?.billBreakDown?.restaurantShare)}`}
        </Text>
      </View>
      <View style={styles.itemRow}>
        <Text
          H5
          textColor={colors.fontSecondColor}
          bold
          style={styles.itemHeading}>
          (After Discounts and promos)
        </Text>
        
      </View>
    </View>
  )
}


const styles = StyleSheet.create({
    cardContainer: {
      backgroundColor: '#fff',
      width: '90%',
      alignSelf: 'center',
      padding: 25,
      paddingTop: 15,
      borderRadius: 15,
      shadowColor: 'gray',
      shadowOffset: {
        width: 0,
        height: 7
      },
      shadowOpacity: 0.43,
      shadowRadius: 9.51,
      elevation: 15,
      marginBottom: 45
    },
    row: {
      display: 'flex',
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'flex-start'
    },
    heading: {
      flex: 0.4,
      marginTop: 10,
      color: colors.fontSecondColor,
      fontWeight: '700'
    },
    text: {
      flex: 0.6,
      marginTop: 10,
      fontWeight: '700'
    },
    itemRowBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderBottomWidth: 0.5,
      borderBottomColor: colors.fontSecondColor,
      marginTop: 10,
      paddingBottom: 5
    },
    itemRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      // flex: 1
    },
    itemHeading: {
      marginTop: 10,
      fontSize: scale(15),
      flex: 0.75
    },
    itemText: {
      marginTop: 10,
      fontWeight: 'bold',
      fontWeight: 600, 
      fontSize: scale(15),
      flex: 0.25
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
    bold: {
      fontWeight: 'bold',
      fontWeight: 600, 
      fontSize: scale(15),
    }
  })
  