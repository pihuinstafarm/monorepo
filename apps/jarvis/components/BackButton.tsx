import React, { useMemo } from "react";
import { Ionicon } from "./icons/Ionicon";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { useNavigation, useRouter } from "expo-router";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";

interface BackButtonProps {
  style?: StyleProp<ViewStyle>;
  callback: () => void;
}

const BackButton = React.memo(({ style, callback }: BackButtonProps) => {
  const colors = useColors();
  const navigate = useNavigation();
  const router = useRouter();
  const dynamicStyles = useMemo<DynamicStyleText>(() => {
    return {
      icon: [
        styles.icon,
        { color: colors.tertiary400, backgroundColor: colors.white },
      ],
    };
  }, [colors]);

  const goBack = () => {
    if (navigate.canGoBack()) {
      return navigate.goBack();
    } else {
      callback();
    }
  };

  return (
    <View style={[styles.container, style]}>
      <Pressable onPress={goBack}>
        <Ionicon
          style={dynamicStyles.icon}
          name="chevron-back-circle"
          size={25}
        />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    margin: 15,
  },
  icon: {
    borderRadius: 5,
    overflow: "hidden",
  },
});

export default BackButton;
