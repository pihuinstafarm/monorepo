import React, { useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";
import CalendarDate from "./CalendarDate";
import { DateState } from "@/types";
import { DateTime } from "luxon";
import DateRow from "./DateRow";
import { DateRange } from "@/hooks/useSelectDateRange";

interface CalendarWeekProps {
  date: Date;
  showDayHeader?: boolean;
  showPrice?: boolean;
  handleClick?: (date: Date) => void;
  selectedDates?: DateRange;
  propertyId?: string;
}

const CalendarWeek = React.memo(
  ({
    date: _date,
    showDayHeader,
    showPrice,
    handleClick,
    selectedDates,
    propertyId,
  }: CalendarWeekProps) => {
    const startDate = useMemo(
      () => DateTime.fromJSDate(_date).startOf("week").toJSDate(),
      [_date]
    );
    const endDate = useMemo(
      () => DateTime.fromJSDate(_date).endOf("week").toJSDate(),
      [_date]
    );

    return (
      <DateRow
        propertyId={propertyId}
        startDate={startDate}
        endDate={endDate}
        showDayHeader={showDayHeader}
        showPrice={showPrice}
        displayWeek={_date}
        handleClick={handleClick}
        selectedDates={selectedDates}
      />
    );
  }
);

const styles = StyleSheet.create({});

export default CalendarWeek;
