import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { StyleSheet, View, Text, StyleProp, TextStyle } from "react-native";

interface CardHeadingProps {
  title: string | number;
  subtitle?: string;
  style?: StyleProp<TextStyle>;
  rightSlot?: React.ReactNode;
}

const CardHeading = React.memo(
  ({ title, style, rightSlot, subtitle }: CardHeadingProps) => {
    const colors = useColors();

    const dynamicStylesText = useMemo<DynamicStyleText>(() => {
      return {
        subtitle: [
          styles.subtitle,
          {
            color: colors.primary200,
          },
        ],
      };
    }, [colors]);

    return (
      <View style={styles.container}>
        <View style={styles.column}>
          <Text style={[styles.text, style]}>{title}</Text>
          {subtitle && (
            <Text style={dynamicStylesText.subtitle}>{subtitle}</Text>
          )}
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
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "bold",
  },
});

export default CardHeading;
