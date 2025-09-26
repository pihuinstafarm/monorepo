import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { ThemedText } from "../ThemedText";
import { DateTime } from "luxon";
import { LogoText } from "../LogoText";
import { useUser } from "@/store/userStore";

export function WelcomeHeader() {
  const { user } = useUser();
  const dateString = DateTime.now().toLocaleString(
    DateTime.DATE_MED_WITH_WEEKDAY
  );

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        <Text style={styles.greetingText}>
          Good Morning
          {user && user.firstName ? `, ${user.firstName}` : ""}
        </Text>
        <Text style={styles.dateText}>{dateString}</Text>
      </View>
      <View style={styles.rightContainer}>
        <LogoText />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingLeft: "8%",
    paddingRight: "8%",
    paddingTop: 15,
    paddingBottom: 16,
    flex: 1,
  },
  greetingText: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  dateText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  leftContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
  },
  rightContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});
