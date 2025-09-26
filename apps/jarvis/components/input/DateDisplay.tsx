import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { DateTime } from "luxon";
import React, { useMemo } from "react";
import { View, Text, StyleProp, ViewStyle } from "react-native";
import { StyleSheet } from "react-native";
import { Ionicon } from "../icons/Ionicon";

interface DateDisplayProps {
  value: Date | null;
  updateValue: (data: Date | null) => void;
  label: string;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const DateDisplay = React.memo(
  ({ value, updateValue, label, icon, style }: DateDisplayProps) => {
    const colors = useColors();

    const dynamicStyle = useMemo<DynamicStyleView>(() => {
      return {
        container: [styles.container],
        dateContainer: [
          styles.dateContainer,
          { backgroundColor: colors.secondary400 },
        ],
      };
    }, [colors]);

    const dynamicStyleText = useMemo<DynamicStyleText>(() => {
      return {
        label: [styles.label, { color: colors.primary400 }],
        date: [styles.date, { color: colors.primary700 }],
      };
    }, [colors]);

    const formattedDate = useMemo<string>(() => {
      if (value) {
        return DateTime.fromJSDate(value).toFormat("dd LLL yy");
      }
      return "-- / -- / --";
    }, [value]);

    return (
      <View style={[dynamicStyle.container, style]}>
        <Text style={dynamicStyleText.label}>{label}</Text>
        <View style={dynamicStyle.dateContainer}>
          {icon}
          <Text style={dynamicStyleText.date}>{formattedDate}</Text>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    gap: 5,
  },
  dateContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    padding: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: "bold",
  },
  date: {
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default DateDisplay;
