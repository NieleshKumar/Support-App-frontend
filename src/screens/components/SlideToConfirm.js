import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Pressable,
  PanResponder,
  Dimensions,
  ActivityIndicator,
  Text
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import colors from '../../utils/colors';

const IS_NATIVE_DRIVER = false;

const SlideToConfirm = ({
  onSlideConfirmed,
  onSlideRejected,
  defaultColor = "#5920BC",
  rejectColor = "#D00000",
  defaultIconSize = 30,
  goToBackDuration = 300,
  confirmedPercent = 0.8,
  disableOnConfirmed = false,
  unconfimredTipText = "",
  confirmedTipText = "  >> Accept",
  rejectedTipText = "Reject << ",
  confirmedTipTextStyle,
  rejectedTipTextStyle,
  sliderStyle,
  sliderButtonComponent = null,
  unconfirmedTipTextStyle={},
  loading = false,
}) => {
  const screenWidth = sliderStyle?.width || Dimensions.get('window').width;
  const ballWidth = 70;
  const center = 0;
  const threshold = (screenWidth - ballWidth) / 2 * confirmedPercent;

  const pan = useRef(new Animated.Value(center)).current;
  const bgAnim = useRef(new Animated.Value(center)).current;
  const [disable, setDisable] = useState(false);
  const [startX, setStartX] = useState(null);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => !disable,
    onPanResponderGrant: (e) => {
      setStartX(e.nativeEvent.pageX);
    },
    onPanResponderMove: (e) => {
      const dx = e.nativeEvent.pageX - startX;
      pan.setValue(dx);
      bgAnim.setValue(dx);
    },
    onPanResponderRelease: () => {
      const dx = pan.__getValue();
      if (dx >= threshold) {
        // Accept
        Animated.spring(pan, {
          toValue: (screenWidth - ballWidth) / 2,
          useNativeDriver: IS_NATIVE_DRIVER
        }).start(() => {
          disableOnConfirmed && setDisable(true);
          onSlideConfirmed?.();
        });
      } else if (dx <= -threshold) {
        // Reject
        Animated.spring(pan, {
          toValue: -(screenWidth - ballWidth) / 2,
          useNativeDriver: IS_NATIVE_DRIVER
        }).start(() => {
          onSlideRejected?.();
          Animated.timing(pan, {
            toValue: center,
            duration: goToBackDuration,
            useNativeDriver: IS_NATIVE_DRIVER
          }).start();
        });
      } else {
        // Return to center
        Animated.timing(pan, {
          toValue: center,
          duration: goToBackDuration,
          useNativeDriver: IS_NATIVE_DRIVER
        }).start();
      }
    }
  });

  const backgroundColor = bgAnim.interpolate({
    inputRange: [-(screenWidth / 2), 0, screenWidth / 2],
    outputRange: [rejectColor, defaultColor, colors.green],
    extrapolate: 'clamp'
  });

  const checkOpacity = pan.interpolate({
    inputRange: [0, screenWidth / 4],
    outputRange: [0, 1],
    extrapolate: 'clamp'
  });

  const crossOpacity = pan.interpolate({
    inputRange: [-screenWidth / 4, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp'
  });

  return (
    <Animated.View
      style={[
        {
          backgroundColor,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
          height: 70,
          borderRadius: 40,
          flexDirection: 'row',
        },
        sliderStyle
      ]}
    >
      {/* Reject Text (Left side) */}
      <Text style={[styles.sideText, { color: rejectColor }, unconfirmedTipTextStyle]}>
        {rejectedTipText}
      </Text>

      {/* Slider Ball */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.sliderBall,
          {
            transform: [{ translateX: pan }]
          }
        ]}
      >
        {sliderButtonComponent ? (
          sliderButtonComponent
        ) : (
          <Pressable style={styles.ballContent}>
            <Animated.View style={[styles.iconOverlay, { opacity: checkOpacity }]}>
              <Feather name="check" size={defaultIconSize} color={defaultColor} />
            </Animated.View>
            <Animated.View style={[styles.iconOverlay, { opacity: crossOpacity }]}>
              <Feather name="x" size={defaultIconSize} color={rejectColor} />
            </Animated.View>
          </Pressable>
        )}
      </Animated.View>

      {/* Accept Text (Right side) */}
      <Text style={[styles.sideText, { color: defaultColor }, unconfirmedTipTextStyle]}>
        {confirmedTipText}
      </Text>
     

      {/* Loading Indicator */}
      {loading && (
        <ActivityIndicator
          color={colors.white}
          style={styles.activityIndicator}
          size={defaultIconSize}
        />
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  sliderBall: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1
  },
  ballContent: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  iconOverlay: {
    position: 'absolute'
  },
  sideText: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center'
  },
  activityIndicator: {
    position: 'absolute',
    alignSelf: 'center'
  }
});

export default SlideToConfirm;
