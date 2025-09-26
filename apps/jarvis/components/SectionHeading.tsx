import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ThemedText } from "./ThemedText";
import { HighlightedCounter } from "./HighlightedCounter";

interface SectionHeadingProps {
  count?: number;
  title: string;
  rightSlot?: React.ReactNode;
}

export default function SectionHeading({
  count,
  title,
  rightSlot,
}: SectionHeadingProps) {
  const num = Number(count);
  return (
    <View style={styles.headingContainer}>
      <View style={styles.leftContainer}>
        <ThemedText style={styles.heading}>{title}</ThemedText>
        {!Number.isNaN(num) && <HighlightedCounter count={num} />}
      </View>
      {rightSlot}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    paddingLeft: 6,
    paddingRight: 6,
  },
  leftContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  headingContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    justifyContent: "space-between",
  },
});
