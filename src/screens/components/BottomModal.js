import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native'
import React from 'react'
// import RBSheet from 'react-native-raw-bottom-sheet'
import { useRef } from 'react';
import { useEffect } from 'react';
import { BottomSheet, CheckBox, Dialog, Icon } from 'react-native-elements';
// import { Text } from '../Text';
import { ScrollView } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('screen')
const BottomModal = ({
  listData = [],
  handleChange = () => {},
  labelText = "",
  open=0,
  setOpen=()=>{},
  customComponent = null,
  closeOnSelect = true,
}) => {
  const refRBSheet = useRef();
  // useEffect(() => {
  //   console.log('anc')
  //   if(listData?.length ){
  //     refRBSheet?.current?.open()
  //   }
    
  // },[open])
  const handlePresentModalPress = () => {
    refRBSheet?.current?.open()
}
  return (
    <Dialog
      animationType='fade'
      onBackdropPress={() => setOpen(false)}
       isVisible={open}
       style={{
        maxHeight: height * 0.85
       }}
      //  overlayStyle={{
      //   minHeight: height * 0.3,
      //   maxHeight: height * 0.75

      //  }}
      
    >
      <View style={{...styles.contentContainer, maxHeight: height * 0.65}}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginHorizontal: '5%'
          }}
        >

        <Text bolder H3>{labelText}</Text>
        {/* <Icon name='close' size={30} onPress={() => refRBSheet.current?.close()} /> */}
        <Icon name='close' size={30} onPress={() => setOpen(false)} />
        </View>
        <View style={{ marginVertical: '2%' }} />
        <ScrollView>
        <View style={{ borderBottomColor: '#fff', borderWidth: 1, marginHorizontal: '2%' }} />
        {
        
          !customComponent ? (listData?.map((label, index) => {
            return (
              <Pressable
                onPress={() => {
                  handleChange(labelText)(index)
                  // refRBSheet.current?.close()
                  closeOnSelect ? setOpen(false) : null
                }}
                key={index}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', marginVertical: 5 }}>
                <CheckBox
                  // checked={data?.servingSize === index}
                  onPress={() => {
                    handleChange(labelText)(index)
                    closeOnSelect ? setOpen(false) : null
                  }}
                  checkedIcon="dot-circle-o"
                  uncheckedIcon="circle-o"
                />
                <Text H5>{label}</Text>
              </Pressable>

            )
          })): (
            <>
            {customComponent}
            </>
          )
        }
        </ScrollView>
      </View>
      </Dialog>
    // </RBSheet>
  )
}

export default BottomModal

const styles = StyleSheet.create({
  contentContainer: {
    backgroundColor: 'white',
    paddingTop: 20,
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
    // paddingHorizontal: 10,
    // marginHorizontal: 10
  }
})