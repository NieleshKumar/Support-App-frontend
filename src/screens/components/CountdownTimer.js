import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CountdownTimer = ({
  minutes,
  onComplete,
  alertMinutes = 0,       // minutes below which it goes red
  blinkOnFinish = true,   // enable/disable blinking when finished/alert
}) => {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [visible, setVisible] = useState(true); // for blinking
  const intervalRef = useRef(null);
  const blinkRef = useRef(null);

  useEffect(() => {
    // reset timer
    setSecondsLeft(minutes * 60);
  }, [minutes]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          if (onComplete) onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [minutes]);

  // Start blinking if needed
  useEffect(() => {
    const alertThreshold = alertMinutes * 60;
    const shouldBlink =
      blinkOnFinish &&
      (secondsLeft === 0 || secondsLeft <= alertThreshold);

    if (shouldBlink) {
      if (!blinkRef.current) {
        blinkRef.current = setInterval(() => {
          setVisible((v) => !v);
        }, 300); // blink speed
      }
    } else {
      if (blinkRef.current) {
        clearInterval(blinkRef.current);
        blinkRef.current = null;
      }
      setVisible(true);
    }

    return () => {
      if (blinkRef.current) {
        clearInterval(blinkRef.current);
        blinkRef.current = null;
      }
    };
  }, [secondsLeft, alertMinutes, blinkOnFinish]);

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600) ;
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs =  Math.floor(totalSeconds % 60);
    const twoDigits = (num) => num < 0 ? '00' : num.toString().padStart(2, '0');
    return `${twoDigits(hrs)}:${twoDigits(mins)}:${twoDigits(secs)}`;
  };

  const alertThreshold = alertMinutes * 60;
  const isAlert = secondsLeft === 0 || secondsLeft <= alertThreshold;

  return (
    <View style={[styles.container, {opacity: visible ? 1 : 0.1}]}>
      {/* {visible && ( */}
        <Text style={[styles.timerText, isAlert && styles.alertText]}>
          {formatTime(secondsLeft)}
        </Text>
      {/* )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  timerText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#000',
  },
  alertText: {
    color: 'red',
  },
});

export default CountdownTimer;
