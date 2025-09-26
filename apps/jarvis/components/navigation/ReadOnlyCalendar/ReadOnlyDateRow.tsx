import React from "react";
import { StyleSheet, View, Text } from "react-native";
import ReadOnlyCalendarDate from "./ReadOnlyCalendarDate";
import { DateTime } from "luxon";
import { DateSelectionState } from "@/types";
import { DateRange } from "@/hooks/useSelectDateRange";

interface ReadOnlyDateRowProps {
  startDate: Date;
  endDate: Date;
  showDayHeader?: boolean;
  showPrice?: boolean;
  displayWeek?: Date;
  handleClick?: (date: Date) => void;
  selectedDates?: DateRange;
  propertyId?: string;
}

const ReadOnlyDateRow = React.memo(
  ({
    startDate: _startDate,
    endDate: _endDate,
    showDayHeader,
    showPrice,
    displayWeek: _displayWeek,
    handleClick,
    selectedDates,
    propertyId,
  }: ReadOnlyDateRowProps) => {
    // Creates a array of dates from startdate to enddate
    const dates = React.useMemo<
      {
        key: string;
        date: Date;
        initial: string;
        hidden: boolean;
        selectionState: DateSelectionState;
      }[]
    >(() => {
      const startDate = DateTime.fromJSDate(_startDate).startOf("day");
      const endDate = DateTime.fromJSDate(_endDate).endOf("day");

      // console.log(
      //   `Start: ${startDate.toISODate()} End: ${endDate.toISODate()}`
      // );

      const selectionStart =
        selectedDates?.startDate &&
        DateTime.fromJSDate(selectedDates.startDate);
      const selectionEnd =
        selectedDates?.endDate && DateTime.fromJSDate(selectedDates.endDate);

      const res = [];
      let iter = startDate;
      while (endDate.diff(iter, ["days"]).days >= 0) {
        let selectionState: DateSelectionState = DateSelectionState.NONE;
        if (selectionStart && selectionEnd) {
          if (iter.hasSame(selectionEnd, "day")) {
            selectionState = DateSelectionState.END;
          } else if (iter.hasSame(selectionStart, "day")) {
            selectionState = DateSelectionState.START;
          } else if (
            iter.valueOf() < selectionStart.valueOf() ||
            iter.valueOf() > selectionEnd.valueOf()
          ) {
            selectionState = DateSelectionState.NONE;
          } else {
            selectionState = DateSelectionState.MIDDLE;
          }
        } else if (selectionStart) {
          if (iter.hasSame(selectionStart, "day")) {
            selectionState = DateSelectionState.SINGLE;
          }
        }

        res.push({
          key: iter.toLocaleString(),
          date: iter.toJSDate(),
          initial: iter.toFormat("ccccc"),
          hidden: !!_displayWeek && _displayWeek.getMonth() + 1 !== iter.month,
          selectionState,
        });
        iter = iter.plus({ days: 1 });
      }
      // console.log(res.map((r) => `${r.key} ${r.selectionState}`));
      return res;
    }, [_startDate, _endDate, _displayWeek, selectedDates]);

    return (
      <View style={styles.container}>
        <View style={styles.rowContainer}>
          {dates.map(({ key, date, initial, hidden, selectionState }) => (
            <View style={styles.itemContainer} key={key}>
              {showDayHeader && (
                <Text style={styles.headerText}>{initial}</Text>
              )}

              <ReadOnlyCalendarDate
                date={date}
                showPrice={showPrice}
                hidden={hidden}
                handleClick={handleClick}
                selectionState={selectionState}
                propertyId={propertyId}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
  },
  rowContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 350,
  },
  headerText: {
    textAlign: "center",
    fontSize: 12,
  },
  itemContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    justifyContent: "space-between",
    flexGrow: 1,
  },
});

export default ReadOnlyDateRow;
