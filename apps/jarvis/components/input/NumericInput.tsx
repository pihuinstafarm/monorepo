import {
  DynamicStyle,
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useCallback, useMemo } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { StyleSheet } from "react-native";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";

interface NumericInputProps {
  label?: String;
  value: number;
  updateValue?: (value: number) => void;
}

const NumericInput = React.memo(
  ({ label, value, updateValue }: NumericInputProps) => {
    const colors = useColors();

    const dynamicStyle = useMemo<DynamicStyleText>(() => {
      return {
        input: [
          styles.input,
          {
            borderColor: colors.border200,
          },
        ],
      };
    }, [colors]);

    const dynamicStyleText = useMemo<DynamicStyleText>(() => {
      return {
        icon: [
          {
            color: colors.tertiary400,
          },
        ],
      };
    }, [colors]);

    const callback = (d: string) => {
      if (!updateValue) return;
      const no = Number(d);
      if (!Number.isNaN(no)) {
        updateValue(no);
      } else {
        updateValue(0);
      }
    };

    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View style={styles.inputContainer}>
          <Pressable
            onPressOut={() =>
              updateValue && updateValue(Math.max(value - 1, 0))
            }
          >
            <FontAwesomeIcon
              name="minus-circle"
              style={dynamicStyleText.icon}
              size={25}
            />
          </Pressable>
          <TextInput
            value={value.toString()}
            onChangeText={(d) => callback(d)}
            keyboardType="numeric"
            style={dynamicStyle.input}
            readOnly={!updateValue}
          />
          <Pressable onPressOut={() => callback((value + 1).toString())}>
            <FontAwesomeIcon
              name="plus-circle"
              style={dynamicStyleText.icon}
              size={25}
            />
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  label: {
    fontSize: 14,
  },
  inputContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  input: {
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    minWidth: 70,
    maxWidth: 100,
    textAlign: "center",
  },
});

export default NumericInput;
