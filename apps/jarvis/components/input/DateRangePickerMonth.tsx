import { DateRange } from "@/hooks/useSelectDateRange";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import CalendarMonth from "../navigation/calendar/CalendarMonth";
import MonthYearSelector from "../navigation/calendar/MonthYearSelector";

interface DateRangePickerMonthProps {
  selectedDateRange: DateRange;
  handleClickOnDate: (_dr: Date) => void;
  showPrice?: boolean;
  propertyId?: string;
}

const DateRangePickerMonth = React.memo(
  ({
    selectedDateRange,
    handleClickOnDate,
    propertyId,
    showPrice,
  }: DateRangePickerMonthProps) => {
    const [visibleDate, setVisibleDate] = useState<Date>(new Date());

    return (
      <View style={styles.container}>
        <MonthYearSelector value={visibleDate} updateValue={setVisibleDate} />
        <CalendarMonth
          propertyId={propertyId}
          date={visibleDate}
          handleClick={(x) => handleClickOnDate(x)}
          selectedDates={selectedDateRange}
          showPrice={showPrice}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  month: {
    fontSize: 20,
  },
  year: {
    fontSize: 20,
  },
});

export default DateRangePickerMonth;
