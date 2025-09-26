import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";

interface TabCenterButtonProps {
  openDrawer: () => void;
}

export default function TabCenterButton({ openDrawer }: TabCenterButtonProps) {
  const colors = useColors();
  const size = 24;

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      button: [styles.button],
    };
  }, [colors]);

  return (
    <Pressable style={[dynamicStyles.button, { backgroundColor: colors.tertiary400 }]} onPress={openDrawer}>
      <FontAwesome name="plus" size={size} color="#fff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 50,
    height: 50,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    marginTop: 1,
  },
});




