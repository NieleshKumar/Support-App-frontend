import React, { useState } from 'react';
import { Dimensions, LayoutAnimation, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { scale } from '../utils/scaling';
import colors from '../utils/colors';

// import { COLORS, FONT } from '../constants';
// import { colors } from '../../utilities';

const { width, height } = Dimensions.get('screen')

const styles = StyleSheet.create({
  container: {
    width: width * 0.35,
    height: height * 0.06,
    backgroundColor: 'red',
    flexDirection: 'row',
    overflow: 'visible',
    borderRadius: height * 0.05,
    shadowColor: 'black',
    shadowOpacity: 1.0,
    shadowOffset: {
      width: -2,
      height: 2,
    },
  },
  circle: {
    width: height * 0.05,
    height: height * 0.05,
    borderRadius: height * 0.05,
    backgroundColor: 'white',
    marginTop: 4,
    marginLeft: 5,
    marginRight: 5,
    shadowColor: 'black',
    shadowOpacity: 1.0,
    shadowOffset: {
      width: 2,
      height: 2,
    },
  },
  
  label: {
    alignSelf: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: 6,
    fontWeight: 'bold',
  },
});

const LabeledSwitch = ({
  value = false,
  onText = "OPEN",
  offText = "CLOSED",
  setValue = () => {},
  onColor = null,
  offColor = null,
}) => {

  // const [value, setValue] = useState(value)

  const toggle = () => {
    // define how we will use LayoutAnimation to give smooth transition between state change
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const newValue = !value;
    setValue(newValue)
  }

  const activeContainer =  {
    backgroundColor: value ? onColor ?? colors.primary : offColor ?? colors.black,
    flexDirection: value ? 'row-reverse' : 'row',
  }

  return(
    <TouchableOpacity onPress={toggle}>
        <View style={[
          styles.container,
          activeContainer
        ]}
        >
          <View style={styles.circle} >
            {value ?<View style={{
              transform: [{scale: 3}],
              zIndex: 10
            }}>
            {/* <Text
              style={{
                alignSelf: 'center',
                justifyContent: 'center'
              }}
            >&#128293;</Text> */}
            </View> : null}
          </View>
          <Text
          style={[
            {
              marginTop: scale(13),
              marginHorizontal: scale(8),
              color: 'white',
            }
          ]}
          bolder
          H5
          center
          textColor={colors.white}
          
          >
            {value ? onText : offText}
          </Text>
          {/* <Text style={{
            // ...FONTS.h2,
            fontSize: scale(15),
            fontFamily: fontStyles.MuseoSans300,
            marginTop: scale(12),
            marginHorizontal: scale(10),
            alignSelf: 'baseline',
            color: 'white',

          }}>
            {value ? onText : offText}
          </Text> */}
        </View>
      </TouchableOpacity>
  )
}


export default LabeledSwitch;