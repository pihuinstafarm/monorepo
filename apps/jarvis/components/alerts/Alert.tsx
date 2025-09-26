import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";

interface AlertProps {
  message: string;
  type?: "warn" | "error";
}

const Alert = React.memo(({ message, type }: AlertProps) => {
  const colors = useColors();
  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      container: [
        styles.container,
        // {
        //   backgroundColor:
        //     type === "error"
        //       ? colors.error200
        //       : type === "warn"
        //         ? colors.warning200
        //         : colors.error200,
        // },
      ],
    }),
    [colors, type]
  );

  const dynamicStylesText = useMemo<DynamicStyleText>(
    () => ({
      text: [
        styles.text,
        {
          color:
            type === "error"
              ? colors.error400
              : type === "warn"
                ? colors.warning400
                : colors.error400,
        },
      ],
      icon: [
        styles.icon,
        {
          color:
            type === "error"
              ? colors.error400
              : type === "warn"
                ? colors.warning400
                : colors.error400,
        },
      ],
    }),
    [colors, type]
  );

  return (
    <View style={dynamicStyles.container}>
      <FontAwesomeIcon
        name="exclamation-circle"
        size={18}
        style={dynamicStylesText.icon}
      />
      <Text style={dynamicStylesText.text}>{message}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    display: "flex",
    flex: 1,
    flexDirection: "row",
    gap: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  text: {
    fontSize: 15,
    fontWeight: 500,
  },
  icon: {},
});

export default Alert;
