import React, { useMemo } from "react";
import { Button, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColorScheme";

import HomeScreen from "@/components/navigation/screens/HomeScreen";
import PropertiesScreen from "@/components/navigation/screens/PropertiesScreen";
import { ThemedView } from "@/components/ThemedView";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { NavigationScreenLocalSearchParams } from "@/hooks/useNavigationTabs";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import ProfileScreen from "@/components/navigation/screens/ProfileScreen";
import TabNavigation from "@/components/navigation/TabNavigation";
import CalenderScreen from "@/components/navigation/screens/CalenderScreen";

export default function Index() {
  const colors = useColors();

  const { tab } = useLocalSearchParams<NavigationScreenLocalSearchParams>();

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
      scrollview: [styles.scrollview],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <Animated.ScrollView style={dynamicStyles.scrollview}>
        <SafeAreaView>
          {tab === "Listings" ? (
            <PropertiesScreen />
          ) : tab === "Profile" ? (
            <ProfileScreen />
          ) : tab === "Calendar" ? (
            <CalenderScreen />
          ) :
          (
            <HomeScreen />
          )}
        </SafeAreaView>
      </Animated.ScrollView>
      <TabNavigation />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  scrollview: { flex: 1 },
});
