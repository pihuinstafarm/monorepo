import {
  DynamicStyle,
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { StyleSheet, View, Text, TextStyle, ViewStyle } from "react-native";

interface HighlightedCounterProps {
  count: number;
}

export function HighlightedCounter({ count }: HighlightedCounterProps) {
  const colors = useColors();

  const dynamicStylesView = useMemo<DynamicStyleView>(() => {
    return {
      container: [styles.container, { backgroundColor: colors.secondary400 }],
    };
  }, [colors]);

  const dynamicStylesText = useMemo<DynamicStyleText>(() => {
    return {
      text: [styles.text, { color: colors.black }],
    };
  }, [colors]);

  return (
    <View style={dynamicStylesView.container}>
      <Text style={dynamicStylesText.text}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
    borderRadius: 100,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
