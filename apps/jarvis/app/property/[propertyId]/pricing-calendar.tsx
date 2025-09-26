import CardHeading from "@/components/CardHeading";
import DateRangePickerMonth from "@/components/input/DateRangePickerMonth";
import Input from "@/components/input/Input";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { useColors } from "@/hooks/useColorScheme";
import { DateRange, handleClickOnDate } from "@/hooks/useSelectDateRange";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";
import { useLocalSearchParams, useRouter } from "expo-router";
import { DateTime } from "luxon";
import React, { useMemo, useState } from "react";
import { SafeAreaView, StyleSheet, View, Text } from "react-native";

const PropertyPricingCalendar = React.memo(() => {
  const router = useRouter();
  const { addCustomPricing } = useProperties();
  const popup = usePopup();
  const property = useCurrentProperty();
  const [selectedDateRange, updateSelectedDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
  });
  const handleClick = (d: Date) =>
    handleClickOnDate(selectedDateRange, updateSelectedDateRange, d);
  const [newPrice, setNewPrice] = useState<string>("");

  const selectedDateRangeString = useMemo(() => {
    const startDate =
      selectedDateRange.startDate &&
      DateTime.fromJSDate(selectedDateRange.startDate);
    const endDate =
      selectedDateRange.endDate &&
      DateTime.fromJSDate(selectedDateRange.endDate);
    if (startDate && endDate) {
      return `Update Price for ${startDate.toFormat(
        "LLL d"
      )} to ${endDate.toFormat("LLL d")}`;
    } else if (startDate) {
      return `Update Price for ${startDate.toFormat("LLL d")}`;
    } else {
      return "Select Dates";
    }
  }, [selectedDateRange]);

  const handleSave = async () => {
    if (!property) return popup.setError("This property does not exist.");
    const num = Number(newPrice);
    if (Number.isNaN(num)) return popup.setError("Please enter valid price.");
    const res = await addCustomPricing(
      property.id,
      num,
      selectedDateRange.startDate &&
        DateTime.fromJSDate(selectedDateRange.startDate).toSQLDate(),
      selectedDateRange.endDate &&
        DateTime.fromJSDate(selectedDateRange.endDate).toSQLDate()
    );
    if (res) {
      updateSelectedDateRange({ startDate: null, endDate: null });
      setNewPrice("");
    }
  };

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <View style={styles.container}>
        <SectionHeading title="Pricing Calendar"></SectionHeading>
        <View style={styles.calendarContainer}>
          <View style={styles.calendarBody}>
            <DateRangePickerMonth
              propertyId={property?.id}
              selectedDateRange={selectedDateRange}
              handleClickOnDate={handleClick}
              showPrice
            />
          </View>
        </View>

        <ThemedCard style={styles.card}>
          <Text style={styles.centerText}>{selectedDateRangeString}</Text>
          <View style={styles.inputContainer}>
            <Input
              value={newPrice}
              updateValue={setNewPrice}
              placeholder="Price"
              keyboardType="numeric"
            />
            <ThemedButton title="Save" callback={handleSave} />
          </View>
        </ThemedCard>
      </View>
    </PropertyDetailLayout>
  );
});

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
  month: {
    fontSize: 20,
  },
  year: {
    fontSize: 20,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {},
  card: {
    padding: 20,
  },
  centerText: {
    textAlign: "center",
    marginLeft: "auto",
    marginRight: "auto",
    fontWeight: "bold",
    fontSize: 18,
  },
  inputContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
});

export default PropertyPricingCalendar;
