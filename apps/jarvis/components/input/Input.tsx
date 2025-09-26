import React, { useMemo } from "react";
import {
  InputModeOptions,
  KeyboardTypeOptions,
  StyleProp,
  StyleSheet,
  TextInput,
  TextStyle,
  Text,
  View,
  TextInputProps,
} from "react-native";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { ThemedText } from "../ThemedText";

interface InputProps {
  value?: string;
  updateValue?: (data: string) => void;
  label?: string;
  placeholder?: string;
  inputMode?: InputModeOptions;
  formatAsPhoneNumber?: boolean;
  style?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
  keyboardType?: KeyboardTypeOptions;
  inputProps?: TextInputProps;
}

const formatPhoneNumber = (phone: string) => {
  if (!phone) return "";
  return (
    "+91 " +
    phone.substring(0, 5) +
    (phone.length > 5 ? " " : "") +
    phone.substring(5)
  );
};

const parsePhoneNumber = (formattedPhone: string) => {
  const result = formattedPhone.replace(/\s|\+91/g, "");
  if (result.length > 10) return result.substring(0, 10);
  return result;
};

const Input = React.memo(
  ({
    value,
    updateValue,
    placeholder,
    formatAsPhoneNumber,
    style,
    labelStyle,
    keyboardType,
    inputMode,
    label,
    inputProps,
  }: InputProps) => {
    const colors = useColors();

    const handleChange = (d: string) => {
      if (updateValue) {
        if (formatAsPhoneNumber) {
          updateValue(parsePhoneNumber(d));
        } else {
          updateValue(d);
        }
      }
    };

    const dynamicStyles = useMemo<DynamicStyleText>(() => {
      return {
        input: [
          styles.input,
          {
            borderColor: colors.border200,
            color: value ? colors.black : colors.border400,
            backgroundColor: colors.white,
          },
          style,
        ],
        label: [styles.label, { color: colors.black }, labelStyle],
      };
    }, [colors, style, value, labelStyle]);

    return (
      <View style={styles.container}>
        {label && <ThemedText style={dynamicStyles.label}>{label}</ThemedText>}
        <TextInput
          style={dynamicStyles.input}
          value={
            formatAsPhoneNumber ? formatPhoneNumber(value ?? "") : (value ?? "")
          }
          onChangeText={handleChange}
          placeholder={placeholder}
          maxLength={formatAsPhoneNumber ? 15 : undefined}
          keyboardType={formatAsPhoneNumber ? "numeric" : keyboardType}
          inputMode={formatAsPhoneNumber ? "numeric" : inputMode}
          autoCapitalize="none"
          {...inputProps}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    padding: 12,
    minWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
});

export default Input;
