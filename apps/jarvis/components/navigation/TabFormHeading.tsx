import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";

interface TabFormHeadingProps {
  title: string;
  subtitle?: string;
  closeCallback?: () => void;
}

const TabFormHeading = React.memo(
  ({ title, subtitle, closeCallback }: TabFormHeadingProps) => {
    const colors = useColors();

    const dynamicStyleText = useMemo<DynamicStyleText>(() => {
      return {
        subtitle: [
          styles.subtitle,
          {
            color: colors.primary400,
          },
        ],
      };
    }, [colors]);

    return (
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          <Text style={styles.heading}>{title}</Text>
          {subtitle && (
            <Text style={dynamicStyleText.subtitle}>{subtitle}</Text>
          )}
        </View>
        {closeCallback && (
          <Pressable onPressOut={closeCallback}>
            <FontAwesomeIcon name="times-circle" size={24} />
          </Pressable>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    padding: 20,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  leftContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
  },
});

export default TabFormHeading;
