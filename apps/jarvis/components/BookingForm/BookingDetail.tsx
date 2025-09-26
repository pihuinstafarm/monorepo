import React from "react";
import { View, Animated, StyleSheet, Text } from "react-native";
import CardHeading from "../CardHeading";
import Input from "../input/Input";
import NumericInput from "../input/NumericInput";
import TabFormHeading from "../navigation/TabFormHeading";
import PropertySelector from "../PropertySelector";
import { ThemedCard } from "../ThemedCard";
import ThemedButton from "../ThemedButton";
import { _BookingData, CustomerData, NewBookingData } from "@/types";

interface BookingDetailProps {
  data: NewBookingData;
  update: (data: NewBookingData) => void;
  closeCallback?: () => void;
  handleSubmit?: () => void;
  resetForm?: () => Promise<void>;
}

const BookingDetail = React.memo(
  ({
    data,
    update,
    resetForm,
    closeCallback,
    handleSubmit: _handleSubmit,
  }: BookingDetailProps) => {
    const handleSubmit = async () => {
      _handleSubmit && _handleSubmit();
    };

    return (
      <View>
        <TabFormHeading
          title="Register New Booking"
          closeCallback={closeCallback}
        />
        <Animated.ScrollView style={styles.scrollContainer}>
          <View style={styles.formContainer}>
            <ThemedCard style={styles.container}>
              <CardHeading title="How many guests?" />
              <View style={styles.column}>
                <View style={styles.row}>
                  <Text style={styles.label}>Adults</Text>
                  <NumericInput
                    value={data.adultCount}
                    updateValue={(d) => update({ ...data, adultCount: d })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Children</Text>
                <NumericInput
                  value={data.childrenCount}
                  updateValue={(d) => update({ ...data, childrenCount: d })}
                />
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Infants</Text>
                <NumericInput
                  value={data.infantCount}
                  updateValue={(d) => update({ ...data, infantCount: d })}
                />
              </View>
            </ThemedCard>
            <ThemedCard style={styles.container}>
              <CardHeading title="Guest's Contact Number" />
              <Input
                value={data.customer?.mobileNumber ?? undefined}
                updateValue={(d) =>
                  update({
                    ...data,
                    customer: data.customer
                      ? { ...data.customer, mobileNumber: d }
                      : null,
                  })
                }
                placeholder="Guest's Phone Number"
                formatAsPhoneNumber
              />
            </ThemedCard>
            <ThemedCard style={styles.container}>
              <CardHeading title="Select Property" />
              <PropertySelector
                value={data.propertyId}
                updateValue={(d) => update({ ...data, propertyId: d })}
              />
            </ThemedCard>
            <View style={styles.row}>
              {resetForm && (
                <View style={styles.flex1}>
                  <ThemedButton
                    title="Reset Form"
                    backgroundColor="red"
                    callback={resetForm}
                  />
                </View>
              )}
              <View style={styles.flex1}>
                <ThemedButton title="Add Guest Info" callback={handleSubmit} />
              </View>
            </View>
          </View>
        </Animated.ScrollView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 10,
  },
  scrollContainer: {
    height: "100%",
  },
  formContainer: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    paddingLeft: 20,
    paddingRight: 20,
    gap: 15,
    height: "100%",
    marginBottom: 20,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
  },
  datePicker: {
    width: "50%",
    paddingLeft: 5,
    paddingRight: 5,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
  },
  flex1: {
    flex: 1,
  },
});

export default BookingDetail;
