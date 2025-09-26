import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import Animated, { useSharedValue, withTiming } from "react-native-reanimated";
import { useColors } from "@/hooks/useColorScheme";
import TabButton from "./TabButton";

import TabCenterButton from "./TabCenterButton";
import { useGlobalSearchParams, useRouter } from "expo-router";
import BookingForm from "../BookingForm/BookingForm";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";

export default function TabNavigation() {
  const { height } = useWindowDimensions();
  const colors = useColors();
  const router = useRouter();
  const [tabOpen, setTabOpen] = useState<boolean>(false);

  // Animated Quantities
  const navHeight = useSharedValue(height * 0.12);
  const backgroundColor = useSharedValue(colors.white);
  const menuOpacity = useSharedValue(1);

  const openDrawer = useCallback(() => {
    navHeight.value = withTiming(height * 0.9);
    backgroundColor.value = withTiming(colors.secondary700);
    menuOpacity.value = withTiming(0);
    setTabOpen(true);
  }, [height]);

  const closeDrawer = useCallback(() => {
    navHeight.value = withTiming(height * 0.12);
    backgroundColor.value = withTiming(colors.white);
    menuOpacity.value = withTiming(1);
    setTabOpen(false);
  }, [height]);

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      tabContainer: [
        styles.tabContainer,
        {
          backgroundColor: colors.white,
        },
      ],
      container: [
        styles.container,
        {
          borderColor: colors.border200,
          backgroundColor: colors.secondary700,
        },
      ],
    };
  }, [colors, height, navHeight]);

  return (
    <Animated.View
      style={[
        dynamicStyles.container,
        { height: navHeight, backgroundColor: backgroundColor },
      ]}
    >
      {Number(tabOpen) === 1 ? (
        <Animated.ScrollView>
          <BookingForm closeCallback={closeDrawer} />
        </Animated.ScrollView>
      ) : (
        <Animated.View
          style={[dynamicStyles.tabContainer, { opacity: menuOpacity }]}
        >
          <TabButton title="Home" />
          {/* <TabButton title="Properties" /> */}
          <TabButton title="Listings" />
          <TabCenterButton openDrawer={openDrawer} />
          {/* <TabButton title="Financials" /> */}
          <TabButton title="Calendar" />
          <TabButton title="Profile" />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderTopEndRadius: 25,
    borderTopStartRadius: 25,
    borderWidth: 1,
  },
  tabContainer: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    alignContent: "center",
    alignItems: "center",
    paddingLeft: 15,
    paddingRight: 15,
    height: "100%",
  },
});
