import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  StyleSheet,
} from "react-native";
import LoadingIcon from "./icons/LoadingIcon";

interface ThemedButtonProps {
  callback?: () => Promise<void>;
  title: string;
  style?: StyleProp<TextStyle>;
  backgroundColor?: string;
  textColor?: string;
  disabled?: boolean;
}

const ThemedButton = React.memo(
  ({
    title,
    callback,
    backgroundColor,
    style,
    textColor,
    disabled = false,
  }: ThemedButtonProps) => {
    const colors = useColors();
    const [loading, setLoading] = useState<boolean>(false);

    const handleClick = async () => {
      if (callback && !loading && !disabled) {
        setLoading(true);
        try {
          await callback();
        } catch (err) {
          setLoading(false);
          throw err;
        }
        setLoading(false);
      }
    };

    const dynamicStyles = useMemo<DynamicStyleView>(() => {
      return {
        container: [
          styles.container,
          {
            backgroundColor: backgroundColor
              ? backgroundColor
              : loading
                ? colors.tertiary700
                : colors.tertiary400,
            opacity: loading || disabled ? 0.6 : 1,
          },
        ],
      };
    }, [colors, loading, backgroundColor]);

    const dynamicStylesText = useMemo<DynamicStyleText>(() => {
      return {
        text: [
          styles.text,
          { color: textColor ? textColor : colors.white },
          style,
        ],
      };
    }, [colors, style]);

    return (
      <Pressable 
        style={dynamicStyles.container} 
        onPress={disabled ? undefined : handleClick}
        disabled={disabled}
      >
        {loading ? (
          <LoadingIcon color={textColor} size={14} />
        ) : (
          <Text style={dynamicStylesText.text}>{title}</Text>
        )}
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    padding: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    height: 40,
  },
  text: {
    fontSize: 14,
    margin: "auto",
    fontWeight: "bold",
  },
});

export default ThemedButton;
