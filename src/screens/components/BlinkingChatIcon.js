import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Icon } from 'react-native-elements';
import { scale } from '../../utils/scaling';
import { Text } from 'react-native';
import colors from '../../utils/colors';

const BlinkingChatIcon = ({
    icon = null,
    overlayIcon = null
}) => {
    const blinkAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(blinkAnim, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(blinkAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    return (
        <View style={styles.container}>
            {icon ?? <Icon
                name='message'
                type='material'
                size={150}
                color='white'
            />}
            <Animated.View style={[styles.overlay, { opacity: blinkAnim }]}>
                {overlayIcon ?? <Icon
                    name="info"
                    // type="material-community"
                    size={75}
                    color="red"
                />}
                
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: scale(150),
        height: scale(150),
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        bottom: 0,
        right: 0
    },
});

export default BlinkingChatIcon;
