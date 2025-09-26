import { Ionicon } from "@/components/icons/Ionicon";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import React, { useMemo } from "react";
import { Pressable, StyleSheet, View, Text } from "react-native";
import { useColors } from "@/hooks/useColorScheme";
import { DateTime } from "luxon";

interface MonthYearSelectorProps {
  value: Date;
  updateValue: (date: Date) => void;
}

const MonthYearSelector = React.memo(
  ({ value, updateValue }: MonthYearSelectorProps) => {
    const colors = useColors();
    const dynamicStyleText = useMemo<DynamicStyleText>(() => {
      return {
        icon: [styles.icon, { color: colors.black }],
      };
    }, [colors]);

    const month = useMemo(
      () => DateTime.fromJSDate(value).toFormat("LLL"),
      [value]
    );
    const year = useMemo(
      () => DateTime.fromJSDate(value).toFormat("yy"),
      [value]
    );

    const changeCurrentMonth = (diff: number) =>
      updateValue(DateTime.fromJSDate(value).plus({ months: diff }).toJSDate());

    return (
      <View style={styles.container}>
        <Pressable onPress={() => changeCurrentMonth(-1)}>
          <Ionicon
            style={dynamicStyleText.icon}
            name="chevron-back"
            size={30}
          />
        </Pressable>

        <View style={styles.heading}>
          <Text style={styles.text}>{month}</Text>
          <Text style={styles.text}>{year}</Text>
        </View>

        <Pressable onPress={() => changeCurrentMonth(1)}>
          <Ionicon
            style={dynamicStyleText.icon}
            name="chevron-forward"
            size={30}
          />
        </Pressable>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    gap: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {},
  heading: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default MonthYearSelector;
