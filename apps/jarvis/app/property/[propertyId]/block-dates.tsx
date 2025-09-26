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
import { StyleSheet, View, Text } from "react-native";

const BlockDatesPage = () => {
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

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <View style={styles.container}>
        <SectionHeading title="Block Dates"></SectionHeading>
        <View style={styles.calendarContainer}>
          <View style={styles.calendarBody}>
            <DateRangePickerMonth
              propertyId={property?.id}
              selectedDateRange={selectedDateRange}
              handleClickOnDate={handleClick}
            />
          </View>
        </View>

        <ThemedCard style={styles.card}>
          <CardHeading
            style={styles.centerText}
            title="Select Dates"
          ></CardHeading>
          {selectedDateRangeString && (
            <Text style={styles.centerText}>{selectedDateRangeString}</Text>
          )}
          <View style={styles.row}>
            <View style={styles.flex1}>
              <ThemedButton title="Block" callback={handleBlock} />
            </View>
            <View style={styles.flex1}>
              <ThemedButton title="Unblock" callback={handleUnblock} />
            </View>
          </View>
        </ThemedCard>
      </View>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 20,
  },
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
    gap: 5,
  },
  centerText: {
    textAlign: "center",
    marginLeft: "auto",
    marginRight: "auto",
  },
  inputContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  card: {
    padding: 20,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
});

export default BlockDatesPage;
