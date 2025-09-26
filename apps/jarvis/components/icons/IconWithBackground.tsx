import React, { ComponentProps } from "react";
import { FontAwesomeIcon } from "./FontAwesomeIcon";
import { StyleSheet, View } from "react-native";
import { GlyphMap, IconProps } from "@expo/vector-icons/build/createIconSet";
import FontAwesome from "@expo/vector-icons/FontAwesome";

interface IconWithBackgroundProps
  extends IconProps<ComponentProps<typeof FontAwesome>["name"]> {
  size?: number;
  color?: string;
  backgroundColor?: string;
}

const IconWithBackground = React.memo(
  ({ size, color, backgroundColor, name, style }: IconWithBackgroundProps) => {
    return (
      <View>
        <FontAwesomeIcon
          name={name}
          size={size || 10}
          style={[styles.container, { backgroundColor, color }, style]}
        ></FontAwesomeIcon>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: "green",
    borderRadius: 100,
    padding: 2,
    color: "white",
  },
});

export default IconWithBackground;
