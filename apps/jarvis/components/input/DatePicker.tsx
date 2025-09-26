import { DateRange } from "@/hooks/useSelectDateRange";
import React, { useState } from "react";
import DateRangePickerMonth from "./DateRangePickerMonth";

interface DatePickerProps {
  value: Date | null;
  updateValue: (_dr: Date) => void;
  showPrice?: boolean;
  propertyId?: string;
}

const DatePicker = React.memo(
  ({ value, updateValue, showPrice, propertyId }: DatePickerProps) => {
    const dateRange: DateRange = { startDate: value, endDate: null };

    const handleClickOnDate = (d: Date) => {
      updateValue(d);
    };

    return (
      <DateRangePickerMonth
        selectedDateRange={dateRange}
        handleClickOnDate={handleClickOnDate}
        showPrice={showPrice}
        propertyId={propertyId}
      />
    );
  }
);

export default DatePicker;
