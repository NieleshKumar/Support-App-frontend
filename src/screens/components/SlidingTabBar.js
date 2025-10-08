import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  ScrollView,
  Dimensions
} from "react-native";
import { scale } from "../../utils/scaling";
import colors from "../../utils/colors";

const { width } = Dimensions.get("window");

export default class SlidingTabBar extends React.Component {
  constructor(props) {
    super(props);

    const tabCount = props.tabs?.length || 0;

    this.state = {
      active: 0,
      tabPositions: Array(tabCount).fill(0),
      translateX: new Animated.Value(0),
      translateXTabs: Array(tabCount)
        .fill()
        .map((_, i) => new Animated.Value(i === 0 ? 0 : width)),
      translateY: -1000
    };
  }

  handleSlide = (tabIndex) => {
    const { active, tabPositions, translateX, translateXTabs } = this.state;

    Animated.spring(translateX, {
      toValue: tabPositions[tabIndex],
      duration: 100,
      useNativeDriver: true
    }).start();

    const animations = translateXTabs.map((val, i) =>
      Animated.spring(val, {
        toValue: i === tabIndex ? 0 : i < tabIndex ? -width : width,
        duration: 100,
        useNativeDriver: true
      })
    );

    Animated.parallel(animations).start();

    this.setState({ active: tabIndex }, () => {
      this.props?.onTabChange?.(tabIndex);
    });
  };

  render() {
    const { tabs = [], tabContents = [] } = this.props;
    const { active, translateX, translateXTabs, translateY } = this.state;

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
          {/* --- TAB BAR --- */}
          <View
            style={{
              flexDirection: "row",
              marginTop: scale(20),
              height: scale(36),
              position: "relative",
              borderRadius: scale(30)
            }}
          >
            <Animated.View
              style={{
                position: "absolute",
                width: `${100 / tabs.length}%`,
                height: "100%",
                top: 0,
                left: 0,
                backgroundColor: colors.darkgreen,
                borderRadius: scale(30),
                transform: [{ translateX }]
              }}
            />

            {tabs.map((tab, i) => (
              <TouchableOpacity
                key={i}
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.darkgreen,
                  borderLeftWidth: i === 0 ? 1 : 0,
                  borderRightWidth: i === tabs.length - 1 ? 1 : 0,
                    // ✅ Rounded corners only on the first and last tab
                    borderTopLeftRadius: i === 0 ? scale(30) : 0,
                    borderBottomLeftRadius: i === 0 ? scale(30) : 0,
                    borderTopRightRadius: i === tabs.length - 1 ? scale(30) : 0,
                    borderBottomRightRadius: i === tabs.length - 1 ? scale(30) : 0,
                }}
                onLayout={(event) => {
                  const x = event.nativeEvent.layout.x;
                  this.setState((prev) => {
                    const updated = [...prev.tabPositions];
                    updated[i] = x;
                    return { tabPositions: updated };
                  });
                }}
                onPress={() => this.handleSlide(i)}
              >
                <Text
                  style={{
                    color: active === i ? "#fff" : colors.darkgreen
                  }}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* --- TAB CONTENTS --- */}
          <ScrollView style={{ width: "100%" }}>
            {tabContents.map((content, i) => (
              <Animated.View
                key={i}
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  transform: [
                    { translateX: translateXTabs[i] },
                    { translateY: i === 0 ? 0 : -translateY }
                  ]
                }}
                onLayout={(event) =>
                  i === 0 &&
                  this.setState({ translateY: event.nativeEvent.layout.height })
                }
              >
                <View style={{ width: "100%", flex: 1 }}>
                  {active === i ? content : null}
                </View>
              </Animated.View>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  }
}
