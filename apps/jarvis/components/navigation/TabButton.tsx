import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Dimensions } from "react-native";

import { Ionicon } from "@/components/icons/Ionicon";
import { FontAwesomeIcon } from "@/components/icons/FontAwesomeIcon";
import { Colors } from "@/constants/Colors";
import { useColors } from "@/hooks/useColorScheme";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Link, usePathname } from "expo-router";
import { useNavigationTabs } from "@/hooks/useNavigationTabs";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

interface TabButtonProps {
  title: string;
}

const TabButtonIcon = (props: TabButtonProps) => {
  const navigationTab = useNavigationTabs();
  const colors = useColors();
  const size = 24;
  if (props.title === "Home")
    return (
      <Ionicon
        size={size}
        name="home"
        style={{
          color: navigationTab === "Home" ? colors.tertiary400 : colors.black,
        }}
      />
    );
  // if (props.title === "Properties")
  //   return (
  //     <FontAwesomeIcon
  //       name="building"
  //       size={size}
  //       style={{
  //         color:
  //           navigationTab === "Properties" ? colors.tertiary400 : colors.black,
  //       }}
  //     />
  //   );
  // if (props.title === "Financials")
  //   return (
  //     <FontAwesomeIcon
  //       name="dollar"
  //       size={size}
  //       style={{
  //         color:
  //           navigationTab === "Financials" ? colors.tertiary400 : colors.black,
  //       }}
  //     />
  //   );
  if (props.title === "Profile")
    return (
      <FontAwesomeIcon
        name="user-circle-o"
        size={size}
        style={{
          color:
            navigationTab === "Profile" ? colors.tertiary400 : colors.black,
        }}
      />
    );
  if (props.title === "Listings")
    return (
      <MaterialCommunityIcons
        name="format-list-bulleted"
        size={size}
        color={navigationTab === "Listings" ? colors.tertiary400 : colors.black}
      />
    );
  if (props.title === "Calendar")
    return (
      <Feather
        name="calendar"
        size={size}
        color={navigationTab === "Calendar" ? colors.tertiary400 : colors.black}
      />
    );

  return null;
};

export default function TabButton(props: TabButtonProps) {
  const colors = useColors();
  const navigationTab = useNavigationTabs();

  const dynamicStyles = useMemo(() => {
    const tabButtonColor =
      navigationTab === props.title ? colors.tertiary400 : colors.primary400;
    return {
      tabContainer: [
        styles.tabContainer,
        {
          color: tabButtonColor,
        },
      ],
      tabText: [
        styles.tabText,
        {
          color: tabButtonColor,
        },
      ],
    };
  }, [colors, navigationTab]);

  return (
    <ThemedView style={styles.tabElement}>
      <Link href={`/?tab=${props.title}`}>
        <View style={styles.tabContainer}>
          <TabButtonIcon title={props.title} />
          <ThemedText style={dynamicStyles.tabText}>{props.title}</ThemedText>
        </View>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 0,
    backgroundColor: "white",
    paddingTop: 6,
  },
  tabElement: {
    marginTop: "auto",
    marginBottom: "auto",
  },
  tabText: {
    fontSize: 10,
  },
});
