import { DateTime } from "luxon";
import React, { useCallback, useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import ReadOnlyCalenderWeek from "./ReadOnlyCalenderWeek";
import { DateRange } from "@/hooks/useSelectDateRange";

interface ReadOnlyCalendarMonthProps {
  date: Date;
  showPrice?: boolean;
  handleClick?: (date: Date) => void;
  selectedDates?: DateRange;
  propertyId?: string;
}

const ReadOnlyCalendarMonth = React.memo(
  ({
    date: _date,
    showPrice,
    handleClick: _handleClick,
    selectedDates,
    propertyId,
  }: ReadOnlyCalendarMonthProps) => {
    const handleClick = (date: Date) => {
      if (date.getMonth() !== _date.getMonth()) return;
      if (_handleClick) _handleClick(date);
    };

    const weekRowDates = useMemo(() => {
      let res = [];

      let date = DateTime.fromJSDate(_date).startOf("month");

      let safetyCounter = 6; // A month cannot have more than 6 week rows
      let iter = date;
      while (safetyCounter--) {
        res.push({ date: iter.toJSDate(), key: iter.toLocaleString() });
        iter = iter.plus({ weeks: 1 }).startOf("week");
        if (iter.month !== date.month) break;
      }

      return res;
    }, [_date]);

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarBody}>
          {weekRowDates.map((d, index) => (
            <ReadOnlyCalenderWeek
              propertyId={propertyId}
              date={d.date}
              showDayHeader={index == 0}
              key={d.key}
              showPrice={showPrice}
              handleClick={handleClick}
              selectedDates={selectedDates}
            />
          ))}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  calendarContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  calendarHeading: {
    display: "flex",
    flexDirection: "row",
    gap: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  calendarBody: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
  },
});

export default ReadOnlyCalendarMonth;
