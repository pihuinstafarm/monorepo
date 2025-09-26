import CardHeading from "@/components/CardHeading";
import DateRangePickerMonth from "@/components/input/DateRangePickerMonth";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { DateRange, handleClickOnDate } from "@/hooks/useSelectDateRange";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter } from "expo-router";
import { DateTime } from "luxon";
import React, { useMemo, useState } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import PageHeading from "@/components/PageHeading";
import { Colors } from "@/constants/Colors";


export default function CalendarDetailScreen() {
  const router = useRouter();
  const popup = usePopup();
  const [selectedDateRange, updateSelectedDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
  });
  const handleClick = (d: Date) =>
    handleClickOnDate(selectedDateRange, updateSelectedDateRange, d);
  const property = useCurrentProperty();
  const { blockDates, unblockDates } = useProperties();

  const handleBlock = async () => {
    if (!property) return popup.setError("This property does not exist.");
    const res = await blockDates(
      property.id,
      selectedDateRange.startDate &&
      DateTime.fromJSDate(selectedDateRange.startDate).toSQLDate(),
      selectedDateRange.endDate &&
      DateTime.fromJSDate(selectedDateRange.endDate).toSQLDate()
    );
    if (res) {
      updateSelectedDateRange({ startDate: null, endDate: null });
    }
  };

  const handleUnblock = async () => {
    if (!property) return popup.setError("This property does not exist.");
    const res = await unblockDates(
      property.id,
      selectedDateRange.startDate &&
      DateTime.fromJSDate(selectedDateRange.startDate).toSQLDate(),
      selectedDateRange.endDate &&
      DateTime.fromJSDate(selectedDateRange.endDate).toSQLDate()
    );
    if (res) {
      updateSelectedDateRange({ startDate: null, endDate: null });
    }
  };

  const selectedDateRangeString = useMemo(() => {
    const startDate =
      selectedDateRange.startDate &&
      DateTime.fromJSDate(selectedDateRange.startDate);
    const endDate =
      selectedDateRange.endDate &&
      DateTime.fromJSDate(selectedDateRange.endDate);
    if (startDate && endDate) {
      return `${startDate.toFormat("LLL dd")} to ${endDate.toFormat("LLL dd")}`;
    } else if (startDate) {
      return `${startDate.toFormat("LLL dd")}`;
    } else {
      return null;
    }
  }, [selectedDateRange]);

  const backButtonCallback = () => {
    router.replace(`/?tab=Calender`);
  };

  return (
    <View style={styles.container}>

      <PageHeading title="Calender" backButtonCallback={backButtonCallback} />

      <View style={styles.headingTab}>
        <Text style={styles.headingText}>Block / Unblock Dates for </Text>
        <Text style={styles.headingName}>{property?.propertyName}</Text>
      </View>

      <View style={styles.calendar}>
        <DateRangePickerMonth
          propertyId={property?.id}
          selectedDateRange={selectedDateRange}
          handleClickOnDate={handleClick}
        />

        <View style={styles.circle}>
        <View style={styles.legendRow}>
          <View style={styles.blockedCircle} />
          <Text style={styles.legendText}>Already blocked or occupied dates</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={styles.blockedCircleAvailable} />
          <Text style={styles.legendText}>Available dates</Text>
        </View>
        </View>
      </View>


      {selectedDateRangeString ? (
        <Text style={styles.dateText}>{selectedDateRangeString}</Text>
      ) : (
        <Text style={styles.dateText}>Select a date range above</Text>
      )}

      <View style={styles.buttonRow}>
        <ThemedButton title="Block" callback={handleBlock} />
        <ThemedButton title="Unblock" callback={handleUnblock} />
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },
  headingTab: {
    marginTop: 16,
    marginBottom: 16,
    paddingVertical: 16,
    backgroundColor: Colors.light.white,
    borderRadius: 16,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  headingText: {
    fontSize: 18,
    fontWeight: "600",
    // textAlign: "center",
  },
  headingName: {
    fontSize: 18,
    fontWeight: "bold",
    // textAlign: "center",
    color: Colors.light.tertiary400
  },
  calendar: {
    marginBottom: 24,
    backgroundColor: Colors.light.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    borderWidth: 1,
    borderColor: Colors.light.black,
  },
  dateText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 16,
  },

  circle: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    gap: 5,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    // marginTop: 15,
    paddingLeft: 4,
    width: "80%",
    marginLeft: "auto",
    marginRight: "auto",
  },
  blockedCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.light.primary200, // dark gray or blackish tone
    marginRight: 8,
  },
  blockedCircleAvailable: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.light.info400, // dark gray or blackish tone
    marginRight: 8,
  },

  legendText: {
    fontSize: 12,
    color: "#555", // slightly muted for better hierarchy
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginHorizontal: 20,
  },
});
