import React, { useMemo, useState } from "react";
import {
  InputModeOptions,
  KeyboardTypeOptions,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useColors } from "@/hooks/useColorScheme";
import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import ModalContainer from "../modal/ModalContainer";
import { ThemedCard } from "../ThemedCard";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Ionicon } from "../icons/Ionicon";
import CardHeading from "../CardHeading";

interface SelectProps {
  value?: string | null;
  options?: string[];
  optionsWithIds?: { id: string; label: string }[];
  updateValue?: (data: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

const Select = React.memo(
  ({
    value,
    options,
    optionsWithIds,
    updateValue,
    placeholder,
    style,
  }: SelectProps) => {
    const colors = useColors();
    const [showOptionsModal, setShowOptionsModal] = useState<boolean>(false);

    const selectedLabel = useMemo<string | undefined>(
      () => optionsWithIds?.find((x) => x.id === value)?.label,
      [value, optionsWithIds]
    );

    const handleChange = (d: string) => {
      if (updateValue) {
        if (value === d) {
          updateValue("");
        } else {
          updateValue(d);
        }
      }
      setShowOptionsModal(false);
    };

    const dynamicStyles = useMemo<DynamicStyleView>(() => {
      return {
        input: [styles.input, { borderColor: colors.border200 }, style],
      };
    }, [colors, style]);

    const dynamicStylesText = useMemo<DynamicStyleText>(() => {
      return {
        inputText: [styles.inputText],
        placeholder: [styles.placeholder, { color: "#A3A3A3" }],
      };
    }, []);

    return (
      <View>
        <Pressable
          onPress={(e) => {
            e.preventDefault();
            setShowOptionsModal(true);
          }}
        >
          {/* <TextInput
            style={dynamicStyles.input}
            value={value ?? undefined}
            placeholder={showOptionsModal ? "true" : "false"}
          /> */}
          <View style={dynamicStyles.input}>
            {value ? (
              <Text style={dynamicStylesText.inputText}>
                {selectedLabel || value}
              </Text>
            ) : (
              <Text style={dynamicStylesText.placeholder}>{placeholder}</Text>
            )}
            <Ionicon name="chevron-down" size={20} />
          </View>
        </Pressable>
        <ModalContainer visible={showOptionsModal}>
          <ThemedCard style={styles.card}>
            <CardHeading
              title="Select a option"
              rightSlot={
                <Pressable onPress={() => setShowOptionsModal(false)}>
                  <FontAwesomeIcon
                    name="times-circle"
                    size={20}
                  ></FontAwesomeIcon>
                </Pressable>
              }
            ></CardHeading>
            {optionsWithIds?.map((option, index) => (
              <Pressable onPress={() => handleChange(option.id)} key={index}>
                <View style={styles.optionContainer} key={index}>
                  <View style={styles.checkboxContainer}>
                    <BouncyCheckbox
                      onPress={() => handleChange(option.id)}
                      isChecked={option.id === value}
                      useBuiltInState={false}
                    />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <Text style={styles.optionText}>{option.label}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
            {options?.map((option, index) => (
              <Pressable onPress={() => handleChange(option)} key={index}>
                <View style={styles.optionContainer} key={index}>
                  <View style={styles.checkboxContainer}>
                    <BouncyCheckbox
                      isChecked={option === value}
                      useBuiltInState={false}
                      onPress={() => handleChange(option)}
                    />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <Text style={styles.optionText}>{option}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ThemedCard>
        </ModalContainer>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    minWidth: 150,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
  },
  optionContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    gap: 10,
    justifyContent: "flex-start",
  },
  checkboxContainer: {},
  optionTextContainer: {
    display: "flex",
    flexDirection: "row",
  },

  optionText: {
    fontSize: 16,
    color: "#8C8C8C",
  },
  inputText: {
    fontSize: 16,
  },
  placeholder: {
    fontSize: 16,
  },
});

export default Select;
