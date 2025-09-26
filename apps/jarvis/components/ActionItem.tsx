import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  StyleProp,
  ViewStyle,
  Pressable,
} from "react-native";
import { Ionicon } from "./icons/Ionicon";

export interface ActionItemProps {
  itemHeading: String;
  callback: () => void;
  contents?: React.ReactNode;
  open?: Boolean;
  style?: StyleProp<ViewStyle>;
}

export default function ActionItem(props: ActionItemProps) {
  const colors = useColors();

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      container: [
        styles.container,
        { backgroundColor: colors.white, borderColor: colors.border200 },
      ],
    };
  }, [colors]);

  return (
    <Pressable onPress={props.callback}>
      <View style={[dynamicStyles.container, props.style]}>
        <Text style={styles.heading}>{props.itemHeading}</Text>
        <Ionicon name="chevron-forward" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    padding: 4,
    paddingLeft: 15,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  heading: {
    fontSize: 14,
  },
});
