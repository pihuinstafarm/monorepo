import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import CardHeading from "./CardHeading";
import { DateTime } from "luxon";
import { useProperties } from "@/store/propertyStore";
import { randomUUID } from "expo-crypto";
import { usePopup } from "@/store/loadingPopupStore";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useDateInfo } from "@/store/dateInfoStore";
import { _BookingData, Charge } from "@/types";
import LoadingIcon from "./icons/LoadingIcon";

interface PaymentInvoiceProps {
  booking: Omit<_BookingData, "customerId">;
}

const PaymentInvoice = React.memo(({ booking }: PaymentInvoiceProps) => {
  const invoiceTotal = useMemo<number>(() => {
    return (
      booking.rentalCharge +
      booking.extraGuestCharge +
      booking.gstAmount -
      booking.totalDiscount
    );
  }, [booking]);

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.paymentHeading}>Charges</Text>
        </View>
        <View style={styles.column}>
          <View style={styles.row}>
            <Text style={styles.paymentText}>Rental Charge</Text>
            <Text style={styles.paymentText}>₹ {booking.rentalCharge}</Text>
          </View>
          {!!booking.extraGuestCharge && (
            <View style={styles.row}>
              <Text style={styles.paymentText}>Extra Guest Charge</Text>
              <Text style={styles.paymentText}>
                ₹ {booking.extraGuestCharge}
              </Text>
            </View>
          )}
          {!!booking.gstAmount && (
            <View style={styles.row}>
              <Text style={styles.paymentText}>
                GST {!!booking.gstPercentage && `@ ${booking.gstPercentage}%`}
              </Text>
              <Text style={styles.paymentText}>₹ {booking.gstAmount}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.paymentHeading}>Discount</Text>
          <Text style={styles.paymentText}>
            - ₹{" "}
            {booking.ownerDiscount +
              booking.multipleNightsDiscount +
              booking.couponDiscount}
          </Text>
        </View>
        {/* <View style={styles.column}>
          {!!booking.ownerDiscount && (
            <View style={styles.row}>
              <Text style={styles.paymentText}>Owner Discount</Text>
              <Text style={styles.paymentText}>
                - ₹ {booking.ownerDiscount}
              </Text>
            </View>
          )}
          {!!booking.multipleNightsDiscount && (
            <View style={styles.row}>
              <Text style={styles.paymentText}>Multiple Nights Discount</Text>
              <Text style={styles.paymentText}>
                - ₹ {booking.multipleNightsDiscount}
              </Text>
            </View>
          )}
          {!!booking.couponDiscount && (
            <View style={styles.row}>
              <Text style={styles.paymentText}>Coupon Discount</Text>
              <Text style={styles.paymentText}>₹ {booking.couponDiscount}</Text>
            </View>
          )}
        </View> */}
      </View>

      {invoiceTotal ? (
        <View style={styles.row}>
          <Text style={styles.total}>Invoice Amount</Text>
          <Text style={styles.total}>₹ {invoiceTotal}</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  paymentHeading: {
    fontSize: 16,
    fontWeight: "bold",
  },
  paymentText: {
    fontSize: 16,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  total: {
    fontSize: 18,
    fontWeight: "bold",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    paddingVertical: 5,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default PaymentInvoice;
