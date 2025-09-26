import React from "react";
import { StyleSheet, View, Text, StyleProp, TextStyle } from "react-native";
import BackButton from "./BackButton";

interface PageHeadingProps {
  title: string;
  style?: StyleProp<TextStyle>;
  rightSlot?: React.ReactNode;
  backButtonCallback: () => void;
}

const PageHeading = React.memo(
  ({ title, style, rightSlot, backButtonCallback }: PageHeadingProps) => {
    return (
      <View style={styles.container}>
        <View style={styles.row}>
          <BackButton callback={backButtonCallback} />
          <Text style={[styles.text, style]}>{title}</Text>
        </View>
        {rightSlot}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default PageHeading;
