import React, { useMemo } from "react";
import { StyleSheet, View, Text } from "react-native";
import ReadOnlyCalendarDate from "./ReadOnlyCalendarDate";
import { DateState } from "@/types";
import { DateTime } from "luxon";
import ReadOnlyDateRow from "./ReadOnlyDateRow";
import { DateRange } from "@/hooks/useSelectDateRange";

interface ReadOnlyCalenderWeekProps {
  date: Date;
  showDayHeader?: boolean;
  showPrice?: boolean;
  handleClick?: (date: Date) => void;
  selectedDates?: DateRange;
  propertyId?: string;
}

const ReadOnlyCalenderWeek = React.memo(
  ({
    date: _date,
    showDayHeader,
    showPrice,
    handleClick,
    selectedDates,
    propertyId,
  }: ReadOnlyCalenderWeekProps) => {
    const startDate = useMemo(
      () => DateTime.fromJSDate(_date).startOf("week").toJSDate(),
      [_date]
    );
    const endDate = useMemo(
      () => DateTime.fromJSDate(_date).endOf("week").toJSDate(),
      [_date]
    );

    return (
      <ReadOnlyDateRow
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

export default ReadOnlyCalenderWeek;
