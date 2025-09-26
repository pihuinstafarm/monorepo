import React from "react";
import { Colors } from "@/constants/Colors";
import { Appearance, useColorScheme } from "react-native";
Appearance.setColorScheme("light");

const useColors = () => {
  const darkMode = useColorScheme() === "dark";
  const colors = React.useMemo(() => {
    return darkMode ? Colors.dark : Colors.light;
  }, [darkMode]);

  return colors;
};

export { useColorScheme, useColors };
