import React, { useEffect, useMemo, useState } from "react";
import { View, Animated, Text, StyleSheet } from "react-native";
import GlobalCustomerSearch from "../GlobalCustomerSearch";
import TabFormHeading from "../navigation/TabFormHeading";
import NewUserForm from "../NewUserForm";
import ThemedButton from "../ThemedButton";
import { ThemedCard } from "../ThemedCard";
import { DateState, NewBookingData } from "@/types";
import { Ionicon } from "../icons/Ionicon";
import DateDisplay from "../input/DateDisplay";
import DateRangePickerMonth from "../input/DateRangePickerMonth";
import {
  DateRange,
  handleClickOnDate,
  isCheckin,
  isCheckout,
} from "@/hooks/useSelectDateRange";
import { DateTime } from "luxon";
import BookingSourceSelector from "../BookingSourceSelector";
import { useDateInfo } from "@/store/dateInfoStore";
import { usePopup } from "@/store/loadingPopupStore";
import Alert from "../alerts/Alert";

interface BookingPropertyInfoProps {
  data: NewBookingData;
  update: (data: NewBookingData) => void;
  closeCallback?: () => void;
  handleSubmit?: () => void;
  handleBack?: () => void;
}

const BookingPropertyInfo = React.memo(
  ({
    data,
    update,
    closeCallback,
    handleBack,
    handleSubmit,
  }: BookingPropertyInfoProps) => {
    const { getDateInfo } = useDateInfo();
    const popup = usePopup();
    const [errorMessage, setErrorMessage] = useState<string>();

    const propertyDates = {
      startDate: data.checkinDate ? new Date(data.checkinDate) : null,
      endDate: data.checkoutDate ? new Date(data.checkoutDate) : null,
    };
    const updatePropertyDates = (d: DateRange) => {
      const startDate = d.startDate && DateTime.fromJSDate(d.startDate);
      const endDate = d.endDate && DateTime.fromJSDate(d.endDate);
      if (startDate && endDate) {
        console.log("updating both");
        update({
          ...data,
          checkinDate: startDate.toSQLDate()!,
          checkoutDate: endDate.toSQLDate()!,
        });
      } else if (startDate) {
        console.log("updating startdate");
        update({
          ...data,
          checkinDate: startDate.toSQLDate()!,
          checkoutDate: "",
        });
      } else {
        console.log("deselecting start date");
        update({
          ...data,
          checkinDate: "",
          checkoutDate: "",
        });
      }
    };
    const handleClick = async (d: Date) => {
      setErrorMessage(undefined);
      const checkin = isCheckin(propertyDates, d);
      const checkout = isCheckout(propertyDates, d);
      const clickedDate = DateTime.fromJSDate(d).startOf("day");

      if (!data.propertyId) return popup.setError("No Property Selected.");
      console.log(checkin, checkout);

      // If checkin => current date should not be blocked
      if (checkin) {
        const status = getDateInfo(d, data.propertyId).status;
        if (status === DateState.BLOCKED) {
          return setErrorMessage("This date is blocked for checkin.");
        } else if (status === DateState.BOOKED) {
          return setErrorMessage("This date is already booked.");
        } else if (status !== DateState.IDLE) {
          return;
        }
      }

      // If checkout => all dates from checkin should be free
      if (checkout && propertyDates.startDate) {
        let i = DateTime.fromJSDate(propertyDates.startDate).startOf("day");
        while (clickedDate.diff(i, "days").days > 0) {
          const status = getDateInfo(i.toJSDate(), data.propertyId).status;
          if (status === DateState.BLOCKED) {
            return setErrorMessage("Some dates are blocked for checkout.");
          } else if (status === DateState.BOOKED) {
            return setErrorMessage("Some dates are already booked.");
          } else if (status !== DateState.IDLE) {
            return;
          }
          i = i.plus({ days: 1 });
        }
      }
      handleClickOnDate(propertyDates, updatePropertyDates, d);
    };

    return (
      <View>
        <TabFormHeading title="Select Dates" closeCallback={closeCallback} />
        <Animated.ScrollView style={styles.scrollContainer}>
          <View style={styles.formContainer}>
            <ThemedCard style={styles.container}>
              <View style={styles.row}>
                <DateDisplay
                  label="Check-in Date"
                  value={propertyDates.startDate}
                  updateValue={() => {}}
                  icon={<Ionicon name="enter-outline" size={20} />}
                  style={styles.datePicker}
                />
                <DateDisplay
                  label="Check-out Date"
                  value={propertyDates.endDate}
                  updateValue={() => {}}
                  icon={<Ionicon name="exit-outline" size={20} />}
                  style={styles.datePicker}
                />
              </View>
              {data.propertyId ? (
                <>
                  <DateRangePickerMonth
                    propertyId={data.propertyId}
                    selectedDateRange={propertyDates}
                    handleClickOnDate={handleClick}
                    showPrice
                  />
                  {errorMessage && <Alert message={errorMessage} />}
                </>
              ) : (
                <Text>No Property has been selected</Text>
              )}
            </ThemedCard>
            <ThemedCard>
              <BookingSourceSelector
                source={data.bookingSource}
                update={(d) => update({ ...data, bookingSource: d })}
              />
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
    padding: 10,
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
    flex: 1,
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

export default BookingPropertyInfo;
