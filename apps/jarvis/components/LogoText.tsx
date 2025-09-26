import React from "react";
import { ThemedText } from "./ThemedText";
import { StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";

interface LogoTextProps {
  size?: number;
  color?: string;
}

export function LogoText({ size, color }: LogoTextProps) {
  const colors = useColors();

  const dynamicStyles = React.useMemo<DynamicStyleText>(() => {
    return {
      logoText: [
        styles.logoText,
        {
          color: color ? color : colors.tertiary400,
          fontSize: size ? size : 36,
        },
      ],
    };
  }, [colors, color, size]);
  return <ThemedText style={dynamicStyles.logoText}>Jarvis</ThemedText>;
}

const styles = StyleSheet.create({
  logoText: {
    fontFamily: "Cookie",
    padding: 10,
    paddingTop: 25,
  },
});
