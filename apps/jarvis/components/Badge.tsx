import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";

export function Badge({
  text,
  type,
}: {
  text: string;
  type?: "error" | "success" | "info";
}) {
  const colors = useColors();

  const dynamicStyle = useMemo<DynamicStyleView>(
    () => ({
      badge: [
        styles.badge,
        {
          backgroundColor:
            type === "error"
              ? colors.error200
              : type === "info"
                ? colors.info200
                : type === "success"
                  ? colors.success200
                  : undefined,
        },
      ],
    }),
    [colors, type]
  );

  const dynamicStyleText = useMemo<DynamicStyleText>(
    () => ({
      badgeText: [
        styles.badgeText,
        {
          color:
            type === "error"
              ? colors.error500
              : type === "info"
                ? colors.info700
                : type === "success"
                  ? colors.success500
                  : undefined,
        },
      ],
    }),
    [colors, type]
  );

  return (
    <View style={styles.container}>
      <View style={dynamicStyle.badge}>
        <Text style={dynamicStyleText.badgeText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignContent: "center",
  },
  badge: {
    padding: 3,
    borderRadius: 5,
  },
  badgeText: {
    fontSize: 12,
  },
});
