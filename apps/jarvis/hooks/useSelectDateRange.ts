import { DateTime } from "luxon";
import React, { useState } from "react";

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export const handleClickOnDate = (
  selectedDateRange: DateRange,
  updateSelectedDateRange: (d: DateRange) => void,
  _date: Date
) => {
  const query = DateTime.fromJSDate(_date).startOf("day");
  if (!selectedDateRange.startDate) {
    updateSelectedDateRange({ startDate: _date, endDate: null });
  } else if (!selectedDateRange.endDate) {
    const startDate = DateTime.fromJSDate(selectedDateRange.startDate).startOf(
      "day"
    );
    if (query.valueOf() < startDate.valueOf()) {
      updateSelectedDateRange({ startDate: _date, endDate: null });
    } else if (query.valueOf() > startDate.endOf("day").valueOf()) {
      updateSelectedDateRange({ ...selectedDateRange, endDate: _date });
    } else {
      // New selected date same as start date => deselect the date
      updateSelectedDateRange({ startDate: null, endDate: null });
    }
  } else {
    updateSelectedDateRange({ startDate: _date, endDate: null });
  }
};

export const compareDate = (date1: Date, date2: Date): number => {
  const date11 = DateTime.fromJSDate(date1).startOf("day").toUnixInteger();
  const date21 = DateTime.fromJSDate(date2).startOf("day").toUnixInteger();

  if (date11 < date21) return -1;
  if (date11 > date21) return 1;
  else return 0;
};

export const isCheckin = (range: DateRange, clickedDate: Date): boolean => {
  // Current date being selected is selected as checkin only in these cases:
  // I.   Daterange start date is null
  if (range.startDate === null) return true;
  // II.  Daterange end date is not null
  if (range.endDate !== null) return true;
  // III. Clicked date < Date range start date
  if (compareDate(clickedDate, range.startDate) == -1) return true;
  return false;
};

export const isCheckout = (range: DateRange, clickedDate: Date): boolean => {
  // Current date being selected is selected as checkout only in these cases:
  // I. Daterange startdate is not null and end date is null and selected date is greater than checkin date
  if (
    range.startDate !== null &&
    range.endDate === null &&
    compareDate(clickedDate, range.startDate) == 1
  )
    return true;
  return false;
};
