import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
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
import { Ionicon } from "../icons/Ionicon";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import DateRangePickerMonth from "./DateRangePickerMonth";
import DatePicker from "./DatePicker";
import { DateTime } from "luxon";
import CardHeading from "../CardHeading";
import ThemedButton from "../ThemedButton";

interface DateInputProps {
  value: Date | null;
  updateValue: (data: Date) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
}

const DateInput = React.memo(
  ({
    value,
    updateValue,
    placeholder,
    style,
    label,
    labelStyle,
  }: DateInputProps) => {
    const colors = useColors();
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);

    const dateString = useMemo<string>(() => {
      const dt = value && DateTime.fromJSDate(value);
      if (dt && dt.isValid) {
        return dt.toLocaleString(DateTime.DATE_MED);
      } else return "";
    }, [value]);

    const handleSubmit = async () => {
      if (updateValue) {
        if (selectedDate) updateValue(selectedDate);
      }
      setShowCalendarModal(false);
    };

    useEffect(() => {
      setSelectedDate(value);
    }, []);

    const dynamicStyles = useMemo<DynamicStyleView>(() => {
      return {
        input: [styles.input, { borderColor: colors.border200 }, style],
      };
    }, [colors, style]);

    const dynamicStylesText = useMemo<DynamicStyleText>(() => {
      return {
        inputText: [styles.inputText],
        placeholder: [styles.placeholder, { color: colors.border400 }],
        labelStyle: [styles.labelStyle, { color: colors.black }, labelStyle],
      };
    }, [colors, labelStyle]);

    return (
      <View>
        {label && <Text style={dynamicStylesText.labelStyle}>{label}</Text>}
        <Pressable
          onPress={(e) => {
            e.preventDefault();
            setShowCalendarModal(true);
          }}
        >
          <View style={dynamicStyles.input}>
            {dateString ? (
              <Text style={dynamicStylesText.inputText}>{dateString}</Text>
            ) : (
              <Text style={dynamicStylesText.placeholder}>{placeholder}</Text>
            )}
            <FontAwesome name="calendar-o" size={15} color={colors.border400} />
          </View>
        </Pressable>
        <ModalContainer visible={showCalendarModal}>
          <ThemedCard style={styles.card}>
            <CardHeading
              title="Select Date"
              rightSlot={
                <Pressable onPress={() => setShowCalendarModal(false)}>
                  <FontAwesome name="times-circle" size={25} />
                </Pressable>
              }
            ></CardHeading>
            <DatePicker value={selectedDate} updateValue={setSelectedDate} />
            <ThemedButton title="Select Date" callback={handleSubmit} />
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
    gap: 15,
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
  labelStyle: {
    fontSize: 12,
    marginVertical: 5,
  },
});

export default DateInput;
