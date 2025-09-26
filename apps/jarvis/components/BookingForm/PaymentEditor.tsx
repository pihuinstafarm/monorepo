import {
  _BookingData,
  _PaymentData,
  NewBookingData,
  PaymentData,
} from "@/types";
import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import CardHeading from "../CardHeading";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { ThemedCard } from "../ThemedCard";
import EditPayment from "./EditPayment";
import { usePopup } from "@/store/loadingPopupStore";
import { sortByDate } from "@/constants/common";

interface PaymentEditorProps {
  booking: _BookingData;
  payments: _PaymentData[];
  update: (charges: _PaymentData[]) => void;
}

const PaymentEditor = React.memo(
  ({ booking, update, payments }: PaymentEditorProps) => {
    const popup = usePopup();

    const updateOnePayment = (p: _PaymentData) => {
      if (!payments) {
        update([p]);
      } else {
        update([...payments.map((x) => (x.id === p.id ? p : x))]);
      }
    };

    const deletePayment = (p: _PaymentData) => {
      popup.setConfirm(
        "Are you sure you want to delete this payment? This action cannot be reversed!",
        () => {
          if (payments) {
            update(payments.filter((x) => x.id !== p.id));
          }
          popup.setSuccess("Payment Deleted.");
        }
      );
    };

    return (
      <View style={styles.formContainer}>
        {payments ? (
          <View style={styles.column}>
            {payments.map((payment, index) => (
              <ThemedCard style={styles.container}>
                <CardHeading
                  title={`Payment ${index + 1}`}
                  rightSlot={
                    <Pressable onPress={() => deletePayment(payment)}>
                      <FontAwesomeIcon name="times" size={18}></FontAwesomeIcon>
                    </Pressable>
                  }
                ></CardHeading>
                <EditPayment payment={payment} update={updateOnePayment} />
              </ThemedCard>
            ))}
          </View>
        ) : (
          <Text>There are no payments.</Text>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  formContainer: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    gap: 15,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  container: {
    padding: 20,
    paddingTop: 10,
  },
});

export default PaymentEditor;
