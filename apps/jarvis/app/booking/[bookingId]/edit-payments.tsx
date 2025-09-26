import PaymentEditor from "@/components/BookingForm/PaymentEditor";
import ImageWithOverlay from "@/components/navigation/ImageWithOverlay";
import PageHeading from "@/components/PageHeading";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { ThemedView } from "@/components/ThemedView";
import { sortByDate } from "@/constants/common";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useCurrentBooking } from "@/hooks/useCurrentProperty";
import { randomUUID } from "@/lib/crypto";
import { useBookings } from "@/store/bookingStore";
import { usePopup } from "@/store/loadingPopupStore";
import { _PaymentData, PaymentData } from "@/types";
import { router } from "expo-router";
import { DateTime } from "luxon";
import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, Animated, View, StyleSheet, Text } from "react-native";
import { usePropertyImage } from "@/hooks/usePropertyImage";

interface EditPaymentsPageProps {}

const EditPaymentPage = React.memo(({}: EditPaymentsPageProps) => {
  const data = useCurrentBooking();
  const colors = useColors();
  const { getPaymentsForBooking, savePaymentPlan } = useBookings();
  const popup = usePopup();
  const { imageUrl } = usePropertyImage(data?.property?.id || null);

  const [payments, _setPayments] = useState<_PaymentData[]>([]);

  const paymentsTotal =
    payments && payments.reduce((ac, c) => ac + c.amount, 0);
  const invoiceTotal =
    data?.booking &&
    data.booking.rentalCharge +
      data.booking.extraGuestCharge -
      data.booking.totalDiscount +
      data.booking.otaCommission +
      data.booking.paymentGatewayCharge +
      data.booking.gstAmount;

  const handleSubmit = async () => {
    if (!data?.booking) {
      return popup.setError("Invalid Booking.");
    }
    const res = await savePaymentPlan(data.booking.id, payments, true);
    if (res) {
      router.replace(`/booking/${data.booking.id}`);
    }
  };

  const createNewPayment = async () => {
    if (!data?.booking) {
      return popup.setError("This booking does not exist.");
    }
    popup.setConfirm("Create a new payment?", () => {
      if (payments) {
        _setPayments([
          ...payments,
          {
            id: randomUUID(),
            amount: 0,
            paymentDate: DateTime.now().toSQLDate(),
            paymentMode: "Cash",
            transactionType: "Credit",
            paymentType: "Rent",
            bankAccountHolderName: null,
            bankAccountNumber: null,
            bankIfsc: null,
            bankName: null,
            bankNickname: null,
            bookingId: data.booking.id,
            referencePersonId: null,
          },
        ]);
      }
      popup.setSuccess("New Payment Created.");
    });
  };

  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    }),
    [colors]
  );

  const loadData = async () => {
    if (data?.booking) {
      const res = await getPaymentsForBooking(data.booking.id);
      if (res) {
        return _setPayments(res);
      }
    }
    _setPayments([]);
  };

  useEffect(() => {
    loadData();
  }, [data?.booking]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <SafeAreaView style={styles.scrollview}>
        <PageHeading
          title="Edit Payments"
          backButtonCallback={() =>
            router.replace(data ? `/booking/${data.booking.id}` : "/")
          }
        ></PageHeading>
        <Animated.ScrollView>
          <View style={styles.column}>
            {data?.property && (
              <View style={styles.rounded}>
                <ImageWithOverlay
                  name={data.property.propertyName}
                  size="small"
                  image={
                    imageUrl 
                      ? { uri: imageUrl }
                      : require("@/assets/images/demo/building1.png")
                  }
                ></ImageWithOverlay>
              </View>
            )}
            {/* <Text>{payments ? JSON.stringify(payments) : "null"}</Text> */}
            <SectionHeading title="Editing Payments"></SectionHeading>
            {invoiceTotal && (
              <ThemedCard style={styles.container}>
                <View style={styles.row}>
                  <Text style={styles.subtitle}>Invoice Total</Text>
                  <Text style={styles.heading}>₹ {invoiceTotal}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.subtitle}>Total Payment</Text>
                  <Text style={styles.heading}>₹ {paymentsTotal}</Text>
                </View>
                <View style={styles.rightAlign}>
                  <ThemedButton
                    title="Add Payment"
                    callback={createNewPayment}
                  ></ThemedButton>
                </View>
              </ThemedCard>
            )}
            {data?.booking ? (
              <>
                <PaymentEditor
                  payments={payments}
                  update={_setPayments}
                  booking={data.booking}
                />
                <ThemedButton
                  title="Save"
                  callback={handleSubmit}
                ></ThemedButton>
              </>
            ) : (
              <Text>Invalid Booking</Text>
            )}
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
    paddingHorizontal: 15,
  },
  scrollview: {
    flex: 1,
    marginBottom: 20,
  },
  container: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  rounded: {
    borderRadius: 20,
    overflow: "hidden",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  rightAlign: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
});

export default EditPaymentPage;
