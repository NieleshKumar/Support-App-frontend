import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Animated,
    ScrollView,
    Image,
    Dimensions
} from "react-native";
import { scale } from "../../utils/scaling";
import colors from "../../utils/colors";
// import { colors, scale } from "../../utilities";

const { width } = Dimensions.get("window");

export default class SlidingTabBar extends React.Component {
    constructor(props){
        super(props)
    }
    state = {
        active: 0,
        xTabOne: 0,
        xTabTwo: 0,
        translateX: new Animated.Value(0),
        translateXTabOne: new Animated.Value(0),
        translateXTabTwo: new Animated.Value(width),
        translateY: -1000
    };

    handleSlide = type => {
        let {
            active,
            xTabOne,
            xTabTwo,
            translateX,
            translateXTabOne,
            translateXTabTwo
        } = this.state;
        Animated.spring(translateX, {
            toValue: type,
            duration: 100,
            useNativeDriver: true
        }).start();
        if (active === 0) {
            Animated.parallel([
                Animated.spring(translateXTabOne, {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true
                }).start(),
                Animated.spring(translateXTabTwo, {
                    toValue: width,
                    duration: 100,
                    useNativeDriver: true
                }).start()
            ]);
        } else {
            Animated.parallel([
                Animated.spring(translateXTabOne, {
                    toValue: -width,
                    duration: 100,
                    useNativeDriver: true
                }).start(),
                Animated.spring(translateXTabTwo, {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true
                }).start()
            ]);
        }
        this.props?.onTabChange()
    };

    render() {
        let {
            xTabOne,
            xTabTwo,
            translateX,
            active,
            translateXTabOne,
            translateXTabTwo,
            translateY
        } = this.state;
        return (
            <View style={{ flex: 1 }}>
                <View
                    style={{
                        width: "100%",
                        marginLeft: "auto",
                        marginRight: "auto",
                        borderRadius: scale(30),
                        flex: 1 
                    }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            marginTop: scale(20),
                            // marginBottom: 20,
                            height: scale(36),
                            position: "relative",
                            borderRadius: scale(30)
                        }}
                    >
                        <Animated.View
                            style={{
                                position: "absolute",
                                width: "50%",
                                height: "100%",
                                top: 0,
                                left: 0,
                                backgroundColor:colors.darkgreen,
                                borderRadius: scale(30),
                                transform: [
                                    {
                                        translateX
                                    }
                                ]
                            }}
                        />
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                justifyContent: "center",
                                alignItems: "center",
                                borderWidth: 1,
                                borderColor: colors.darkgreen,
                                borderRadius: scale(30),
                                borderRightWidth: 0,
                                borderTopRightRadius: 0,
                                borderBottomRightRadius: 0
                            }}
                            onLayout={event =>
                                this.setState({
                                    xTabOne: event.nativeEvent.layout.x
                                })
                            }
                            onPress={() =>
                                this.setState({ active: 0 }, () =>
                                    this.handleSlide(xTabOne)
                                )
                            }
                        >
                            <Text
                                H4 bold
                                style={{
                                    color: active === 0 ? "#fff" : colors.darkgreen
                                }}
                            >
                                {this.props?.tabs[0]}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                justifyContent: "center",
                                alignItems: "center",
                                borderWidth: 1,
                                borderColor: colors.darkgreen,
                                borderRadius: scale(30),
                                borderLeftWidth: 0,
                                borderTopLeftRadius: 0,
                                borderBottomLeftRadius: 0
                            }}
                            onLayout={event =>
                                this.setState({
                                    xTabTwo: event.nativeEvent.layout.x
                                })
                            }
                            onPress={() =>
                                this.setState({ active: 1 }, () =>
                                    this.handleSlide(xTabTwo)
                                )
                            }
                        >
                            <Text
                            H4 bold
                                style={{
                                    color: active === 1 ? "#fff" : colors.darkgreen
                                }}
                            >
                                {this.props?.tabs[1]}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={{width: '100%'}}>
                        <Animated.View
                            
                            style={{
                                justifyContent: "center",
                                alignItems: "center",
                                width: '100%',
                                transform: [
                                    {
                                        translateX: translateXTabOne
                                    }
                                ]
                            }}
                            onLayout={event =>
                                this.setState({
                                    translateY: event.nativeEvent.layout.height
                                })
                            }
                        >
                            <View style={{
                                width: '100%',
                                flex: 1 
                            }}>
                            {this.props?.tab1}
                            </View>
                        </Animated.View>

                        <Animated.View
                            style={{
                                justifyContent: "center",
                                alignItems: "center",
                                transform: [
                                    {
                                        translateX: translateXTabTwo
                                    },
                                    {
                                        translateY: -translateY
                                    }
                                ]
                            }}
                        >
                            <View style={{
                                width: '100%',
                                flex: 1 
                            }}>

                           {active === 1 ? this.props?.tab2 : null}
                            </View>
                        </Animated.View>
                    </ScrollView>
                </View>
            </View>
        );
    }
}