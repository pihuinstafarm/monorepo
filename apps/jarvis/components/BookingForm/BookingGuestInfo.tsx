import React, { useEffect, useMemo, useState } from "react";
import { View, Animated, StyleSheet, Text } from "react-native";
import TabFormHeading from "../navigation/TabFormHeading";
import { ThemedCard } from "../ThemedCard";
import ThemedButton from "../ThemedButton";
import NewUserForm from "../NewUserForm";
import GlobalCustomerSearch from "../GlobalCustomerSearch";
import { useProperties } from "@/store/propertyStore";
import { randomUUID } from "expo-crypto";
import { CustomerData } from "@/types";
import { NewBookingData } from "@/types";
import CardHeading from "../CardHeading";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { v4 } from "uuid";

interface BookingGuestInfoProps {
  data: NewBookingData;
  update: (data: NewBookingData) => void;
  closeCallback?: () => void;
  handleSubmit?: () => void;
  handleBack?: () => void;
}

const BookingGuestInfo = React.memo(
  ({
    data,
    update,
    closeCallback,
    handleSubmit,
    handleBack,
  }: BookingGuestInfoProps) => {
    const { getProperty } = useProperties();

    const setNewUser = (d: CustomerData) => {
      update({ ...data, customer: d, customerId: null });
    };

    const setExistingUser = (customer: CustomerData | null) => {
      update({
        ...data,
        customerId: customer ? customer.id : null,
        customer: {
          id: v4(),
          firstName: "",
          lastName: "",
          dob: "",
          email: "",
          mobileNumber: "",
          gender: "Male",
        },
      });
    };

    const guestCountString = useMemo<string>(() => {
      const guests = [];
      if (data.adultCount > 0)
        guests.push(
          `${data.adultCount} Adult${data.adultCount > 1 ? "s" : ""}`
        );
      if (data.childrenCount > 0)
        guests.push(
          `${data.childrenCount} Kid${data.childrenCount > 1 ? "s" : ""}`
        );
      if (data.infantCount > 0)
        guests.push(
          `${data.infantCount} Infant${data.infantCount > 1 ? "s" : ""}`
        );
      const property = getProperty(data.propertyId);
      return property
        ? `${guests.join(", ")} at ${property.propertyName}`
        : guests.join(", ");
    }, [
      data.adultCount,
      data.childrenCount,
      data.infantCount,
      data.propertyId,
      data.propertyId,
      data.propertyId,
      getProperty,
    ]);

    return (
      <View>
        <TabFormHeading
          title="Add Guest Detail"
          subtitle={guestCountString}
          closeCallback={closeCallback}
        />
        <Animated.ScrollView style={styles.scrollContainer}>
          <View style={styles.formContainer}>
            <ThemedCard style={styles.container}>
              <GlobalCustomerSearch
                selectedCustomerId={data.customerId}
                query={data.customer?.mobileNumber || ""}
                update={setExistingUser}
              />
            </ThemedCard>
            <ThemedCard style={styles.container}>
              <View style={styles.column}>
                <CardHeading
                  title="Create new user"
                  rightSlot={
                    <BouncyCheckbox
                      useBuiltInState={false}
                      isChecked={!data.customerId}
                      onPress={() => update({ ...data, customerId: null })}
                    />
                  }
                ></CardHeading>
              </View>
              {data.customer && (
                <NewUserForm data={data.customer} update={setNewUser} />
              )}
            </ThemedCard>
            <View style={styles.row}>
              <View style={styles.flex1}>
                {handleBack && (
                  <ThemedButton
                    title="Back"
                    callback={async () => handleBack()}
                  ></ThemedButton>
                )}
              </View>
              <View style={styles.flex1}>
                {handleSubmit && (
                  <ThemedButton
                    title="Next"
                    callback={async () => handleSubmit()}
                  />
                )}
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
    gap: 10,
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

export default BookingGuestInfo;
