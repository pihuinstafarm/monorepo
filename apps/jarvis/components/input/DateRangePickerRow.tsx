import React, { useCallback, useState } from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import CalendarWeek from "../navigation/calendar/CalendarWeek";
import { DateTime } from "luxon";
import { Ionicon } from "../icons/Ionicon";
import { usePopup } from "@/store/loadingPopupStore";

interface DateRangePickerRowProps {
  startDate: Date | null;
  updateStartDate: (data: Date) => void;
  endDate: Date | null;
  updateEndDate: (data: Date) => void;
}

const DateRangePickerRow = React.memo(
  ({
    startDate,
    endDate,
    updateEndDate,
    updateStartDate,
  }: DateRangePickerRowProps) => {
    const [visibleDate, updateVisibleDate] = useState<Date>(new Date());
    const popup = usePopup();

    const showNextWeek = useCallback(() => {
      const d = DateTime.fromJSDate(visibleDate);
      if (!d.isValid) popup.setError("invalid date");

      const nextWeekDay = d.plus({ days: 7 });
      const thisWeekSunday = d.plus({ days: 7 - d.weekday });
      const nextWeekMonday = nextWeekDay.plus({ days: 1 - d.weekday });

      if (thisWeekSunday.month === d.month) {
        updateVisibleDate(nextWeekMonday.toJSDate());
      } else {
        updateVisibleDate(thisWeekSunday.toJSDate());
      }
    }, [visibleDate]);

    const showPreviousWeek = useCallback(() => {
      const d = DateTime.fromJSDate(visibleDate);
      if (!d.isValid) popup.setError("invalid date");

      const prevWeekDay = d.plus({ days: -7 });

      // Find the sunday and monday of the previous week
      const prevWeekSunday = prevWeekDay.plus({ days: 7 - d.weekday });
      const thisWeekMonday = d.plus({ days: 1 - d.weekday });

      if (thisWeekMonday.month === d.month) {
        updateVisibleDate(prevWeekSunday.toJSDate());
      } else {
        updateVisibleDate(thisWeekMonday.toJSDate());
      }
    }, [visibleDate]);

    return (
      <View style={styles.container}>
        <View style={styles.rowContainer}>
          <Pressable onPressOut={showPreviousWeek}>
            <Ionicon name="chevron-back" size={30} />
          </Pressable>

          <CalendarWeek date={visibleDate} showDayHeader />
          <Pressable onPressOut={showNextWeek}>
            <Ionicon name="chevron-forward" size={30} />
          </Pressable>
        </View>
        <View style={styles.row}>
          {/* <MonthSelector value={visibleDate} />
          <YearSelector value={visibleDate} /> */}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  rowContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
});

export default DateRangePickerRow;
