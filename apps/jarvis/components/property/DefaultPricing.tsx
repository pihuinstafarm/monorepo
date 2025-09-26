import { _PropertyData, DefaultPricingData, PropertyPricing } from "@/types";
import React from "react";
import { View, Switch, StyleSheet, Text } from "react-native";
import Input from "../input/Input";
import { ThemedCard } from "../ThemedCard";
import CardHeading from "../CardHeading";
import { displayNumber, parseStringToNumber } from "@/constants/common";

interface PropertyDefaultPricingProps {
  pricing: DefaultPricingData;
  setPricing: (value: DefaultPricingData) => void;
}

const PropertyDefaultPricing = ({
  pricing,
  setPricing,
}: PropertyDefaultPricingProps) => {
  const handleChange = (key: keyof DefaultPricingData, value: string) => {
    setPricing({
      ...pricing,
      [key]: value.length ? parseStringToNumber(value) : null,
    });
  };

  const toggleDayWisePricing = () => {
    setPricing({ ...pricing, daywisePrice: !pricing.daywisePrice });
  };

  return (
    <View>
      <View style={styles.row}>
        <Text style={styles.subheading}>Enable Day-wise Pricing</Text>
        <Switch
          value={pricing.daywisePrice == true}
          onValueChange={toggleDayWisePricing}
        ></Switch>
      </View>
      {!pricing.daywisePrice ? (
        <View style={styles.container}>
          <DayCard
            suffix="weekday"
            title="Weekday"
            price={pricing.weekdayPrice}
            discount={pricing.weekdayDiscount}
            handleChange={handleChange}
            hint="(Mon, Tue, Wed, Thu)"
          />
          <DayCard
            suffix="weekendSaturday"
            title="Saturday"
            price={pricing.weekendSaturdayPrice}
            discount={pricing.weekendSaturdayDiscount}
            handleChange={handleChange}
            hint="(Sat)"
          />
          <DayCard
            suffix="weekend"
            title="Weekend"
            price={pricing.weekendPrice}
            discount={pricing.weekendDiscount}
            handleChange={handleChange}
            hint="(Fri, Sun)"
          />
        </View>
      ) : (
        <View style={styles.container}>
          <DayCard
            suffix="monday"
            title="Monday"
            price={pricing.mondayPrice}
            discount={pricing.mondayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="tuesday"
            title="Tuesday"
            price={pricing.tuesdayPrice}
            discount={pricing.tuesdayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="wednesday"
            title="Wednesday"
            price={pricing.wednesdayPrice}
            discount={pricing.wednesdayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="thursday"
            title="Thursday"
            price={pricing.thursdayPrice}
            discount={pricing.thursdayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="friday"
            title="Friday"
            price={pricing.fridayPrice}
            discount={pricing.fridayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="saturday"
            title="Saturday"
            price={pricing.saturdayPrice}
            discount={pricing.saturdayDiscount}
            handleChange={handleChange}
          />
          <DayCard
            suffix="sunday"
            title="Sunday"
            price={pricing.sundayPrice}
            discount={pricing.sundayDiscount}
            handleChange={handleChange}
          />
        </View>
      )}
    </View>
  );
};

const suffixes = [
  "weekday",
  "weekend",
  "weekendSaturday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const DayCard = ({
  suffix,
  price,
  discount,
  title,
  hint,
  handleChange,
}: {
  suffix: (typeof suffixes)[number];
  title: string;
  price: number | null;
  discount: number | null;
  hint?: string;
  handleChange: (key: keyof DefaultPricingData, value: string) => void;
}) => {
  return (
    <ThemedCard style={styles.card}>
      <CardHeading
        title={title}
        style={{ alignItems: "flex-start" }}
        rightSlot={hint && <Text style={styles.hint}>{hint}</Text>}
      />
      <View style={styles.row}>
        <Text style={styles.text}>Price</Text>
        <View>
          <Input
            style={styles.input}
            value={displayNumber(price)}
            updateValue={(d) => handleChange(`${suffix}Price`, d)}
            keyboardType="numeric"
            inputMode="numeric"
          />
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.text}>Discount</Text>
        <View>
          <Input
            style={styles.input}
            value={displayNumber(discount)}
            updateValue={(d) => handleChange(`${suffix}Discount`, d)}
            keyboardType="numeric"
            inputMode="numeric"
          />
        </View>
      </View>
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    paddingVertical: 10,
    width: "100%",
    gap: 10,
  },
  row: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  text: {
    fontSize: 16,
    // fontWeight: "bold",
  },
  input: {
    textAlign: "right",
    width: 150,
  },
  subheading: {
    fontSize: 15,
  },
  flex1: {
    flex: 1,
  },
  hint: {
    fontSize: 12,
    opacity: 0.4,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 10,
  },
});

export default PropertyDefaultPricing;
