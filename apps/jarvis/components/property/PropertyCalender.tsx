import { DateRange } from "@/hooks/useSelectDateRange";
import React, { useMemo, useState } from "react";
import CalendarMonth from "@/components/navigation/calendar/CalendarMonth";
import { DateTime } from "luxon";
import { Pressable, StyleSheet, View, Text } from "react-native";
import ReadOnlyCalendarMonth from "../navigation/ReadOnlyCalendar/ReadOnlyCalendarMonth";


interface PropertyCalenderProps {
  showPrice?: boolean;
  propertyId?: string;
}

const PropertyCalender = React.memo(
  ({
    propertyId,
    showPrice,
  }: PropertyCalenderProps) => {

    const [visibleDate, setVisibleDate] = useState<Date>(new Date());

    const month = useMemo(
      () => DateTime.fromJSDate(visibleDate).toFormat("LLL"),
      [visibleDate]
    );
    const year = useMemo(
      () => DateTime.fromJSDate(visibleDate).toFormat("yy"),
      [visibleDate]
    );

    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.month}>{month}</Text>
          <Text style={styles.year}>{year}</Text>
        </View>

        {/* <CalendarMonth
                    propertyId={propertyId}
                    date={visibleDate}
                    showPrice={showPrice}
                /> */}
        <ReadOnlyCalendarMonth
          propertyId={propertyId}
          date={visibleDate}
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  month: {
    fontSize: 18,
    fontWeight: "600",
  },
  year: {
    fontSize: 18,
    fontWeight: "600",
  },
});


export default PropertyCalender;
