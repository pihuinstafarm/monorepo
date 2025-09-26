import React, { useEffect, useMemo, useState } from "react";
import { View, Animated, Text, StyleSheet, Pressable } from "react-native";
import TabFormHeading from "../navigation/TabFormHeading";
import ThemedButton from "../ThemedButton";
import { ThemedCard } from "../ThemedCard";
import { _PaymentData, NewBookingData } from "@/types";
import { DateTime } from "luxon";
import { useProperties } from "@/store/propertyStore";
import PaymentInvoice from "../PaymentInvoice";
import SectionHeading from "../SectionHeading";
import CardHeading from "../CardHeading";
import PaymentView from "../PaymentView";
import { sortByChargeType, sortByDate } from "@/constants/common";
import { useBookings } from "@/store/bookingStore";
import { handleError } from "@/api/api";
import { usePopup } from "@/store/loadingPopupStore";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import EditInvoiceCharge from "./EditInvoiceCharge";
import { randomUUID } from "@/lib/crypto";
import EditPayment from "./EditPayment";
import LoadingIcon from "../icons/LoadingIcon";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import InvoiceEditor from "./InvoiceEditor";
import Alert from "../alerts/Alert";

enum PaymentPlanViews {
  MAIN,
  EDIT_INVOICE,
  EDIT_PAYMENTS,
}

interface BookingPaymentPlanProps {
  data: NewBookingData;
  update: (data: NewBookingData) => void;
  closeCallback?: () => void;
  handleSubmit?: () => void;
  handleBack?: () => void;
}

const BookingPaymentPlan = React.memo(
  ({
    data,
    update,
    closeCallback,
    handleBack,
    handleSubmit,
  }: BookingPaymentPlanProps) => {
    const { getProperty } = useProperties();
    const { createRentCharge } = useBookings();
    const [initialized, setInitialized] = useState<boolean>(false);
    const [page, setPage] = useState<PaymentPlanViews>(PaymentPlanViews.MAIN);
    const popup = usePopup();
    const colors = useColors();

    const createNewPayment = async () => {
      updateOnePayment({
        id: randomUUID(),
        amount: 0,
        paymentDate: DateTime.now().toSQLDate(),
        paymentMode: "Cash",
        transactionType: "Credit",
        paymentType: "Rent",
        referencePersonId: null,
        bookingId: data.id,
        bankName: null,
        bankAccountHolderName: null,
        bankAccountNumber: null,
        bankIfsc: null,
        bankNickname: null,
      });
    };

    const deletePayment = (p: _PaymentData) => {
      popup.setConfirm(
        "Are you sure you want to delete this payment? This action cannot be reversed!",
        () => {
          if (data.payments) {
            update({
              ...data,
              payments: data.payments.map((x) => (x.id === p.id ? p : x)),
            });
          }
          popup.setSuccess("Payment Deleted.");
        }
      );
    };

    const updateOnePayment = (p: _PaymentData) => {
      if (data.payments.length === 0) {
        update({ ...data, payments: [p] });
      } else {
        update({
          ...data,
          payments: data.payments.map((x) => (x.id === p.id ? p : x)),
        });
      }
    };

    const initialize = async () => {
      setInitialized(true);
      if (!data.checkinDate) {
        popup.setError("Invalid Checkin date.");
        return;
      }
      if (!data.checkoutDate) {
        popup.setError("Invalid Checkout date.");
        return;
      }

      const property = getProperty(data.propertyId);
      const updates: Partial<NewBookingData> = {};
      if (property) {
        updates["gstPercentage"] = property.defaultGstPercentage || 0;
      }
      const rent = await createRentCharge({
        checkinDate: data.checkinDate,
        checkoutDate: data.checkoutDate,
        propertyId: data.propertyId,
      }).catch(() => 0);
      if (rent) {
        updates["rentalCharge"] = rent;
        if (updates["gstPercentage"]) {
          updates["gstAmount"] = Math.ceil(
            (rent * updates["gstPercentage"]) / 100
          );
        }
      }
      update({ ...data, ...updates });
      // const charges = await createInvoice({
      //   ...data,
      //   checkinDate: data.checkinDate,
      //   checkoutDate: data.checkoutDate,
      // });
      // const payments = charges
      //   ? await createPaymentPlan({ checkinDate: data.checkinDate }, charges)
      //   : null;
      // if (charges) {
      //   update({
      //     ...data,
      //     invoiceCharges: charges.sort(sortByChargeType),
      //     payments: payments
      //       ? payments
      //           .map((p) => ({ ...p, _date: p.paymentDate }))
      //           .sort(sortByDate)
      //       : null,
      //   });
      // }
    };

    useEffect(() => {
      initialize().catch((err) => {
        console.error(err);
        const msg = handleError(err);
        popup.setError(msg);
      });
    }, []);

    const dynamicStyleText = useMemo<DynamicStyleText>(() => {
      return {
        editButton: [styles.editButton, { color: colors.info400 }],
      };
    }, [colors]);

    const stayDurationString = useMemo<
      { days: number; propertyName: string } | undefined
    >(() => {
      if (!data.checkinDate || !data.checkoutDate) return undefined;
      const property = getProperty(data.propertyId);
      if (!property) return undefined;
      const stayDuration = DateTime.fromSQL(data.checkoutDate).diff(
        DateTime.fromSQL(data.checkinDate),
        "days"
      ).days;
      return {
        days: stayDuration,
        propertyName: property.propertyName,
      };
    }, [data, getProperty]);

    if (!data.checkinDate || !data.checkoutDate) {
      return (
        <View>
          <TabFormHeading
            title="Editing Invoice"
            closeCallback={closeCallback}
          ></TabFormHeading>
          <View style={styles.formContainer}>
            <Alert message="Invalid checkin or checkout dates."></Alert>
            <ThemedButton
              title="Go back"
              callback={async () => handleBack && handleBack()}
            ></ThemedButton>
          </View>
        </View>
      );
    }
    if (page === PaymentPlanViews.EDIT_INVOICE) {
      return (
        <View>
          <TabFormHeading
            title="Editing Invoice"
            closeCallback={closeCallback}
          ></TabFormHeading>
          <Animated.ScrollView style={styles.scrollContainer}>
            <View style={styles.formContainer}>
              <InvoiceEditor
                booking={{
                  ...data,
                  checkinDate: data.checkinDate,
                  checkoutDate: data.checkoutDate,
                }}
                update={(d) => update({ ...data, ...d })}
              />

              <ThemedButton
                title="Save and Continue"
                callback={async () => setPage(PaymentPlanViews.MAIN)}
              ></ThemedButton>
            </View>
          </Animated.ScrollView>
        </View>
      );
    }

    if (page === PaymentPlanViews.EDIT_PAYMENTS) {
      const invoiceTotal =
        data.rentalCharge + data.extraGuestCharge - data.totalDiscount;
      const paymentsTotal = data.payments.reduce((ac, p) => ac + p.amount, 0);
      return (
        <View>
          <TabFormHeading
            title="Editing Payments"
            closeCallback={closeCallback}
          ></TabFormHeading>
          <Animated.ScrollView style={styles.scrollContainer}>
            <View style={styles.formContainer}>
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
              {data.payments ? (
                <View style={styles.column}>
                  {data.payments.map((payment, index) => (
                    <ThemedCard style={styles.container}>
                      <CardHeading
                        title={`Payment ${index + 1}`}
                        rightSlot={
                          <Pressable onPress={() => deletePayment(payment)}>
                            <FontAwesomeIcon
                              name="times"
                              size={18}
                            ></FontAwesomeIcon>
                          </Pressable>
                        }
                      ></CardHeading>
                      <EditPayment
                        payment={payment}
                        update={updateOnePayment}
                      />
                    </ThemedCard>
                  ))}
                </View>
              ) : (
                <Text>There are no payments.</Text>
              )}
              <ThemedButton
                title="Save and Continue"
                callback={async () => setPage(PaymentPlanViews.MAIN)}
              ></ThemedButton>
            </View>
          </Animated.ScrollView>
        </View>
      );
    }

    return (
      <View>
        <TabFormHeading
          title="Create Payment Plan"
          subtitle={
            stayDurationString &&
            `${stayDurationString.days} days at ${stayDurationString.propertyName}`
          }
          closeCallback={closeCallback}
        />
        <Animated.ScrollView style={styles.scrollContainer}>
          <View style={styles.formContainer}>
            <ThemedCard style={styles.container}>
              <CardHeading
                title="Invoice Details"
                rightSlot={
                  <Pressable
                    onPress={() => setPage(PaymentPlanViews.EDIT_INVOICE)}
                  >
                    <Text style={dynamicStyleText.editButton}>
                      Edit Manually
                    </Text>
                  </Pressable>
                }
              />
              {initialized ? (
                <PaymentInvoice booking={data} />
              ) : (
                <View style={styles.loadingContainer}>
                  <LoadingIcon color="black" size={16} />
                  <Text>Creating Invoice</Text>
                </View>
              )}
            </ThemedCard>
            <ThemedCard style={styles.container}>
              <CardHeading
                title="Payment Plan"
                rightSlot={
                  <Pressable
                    onPress={() => setPage(PaymentPlanViews.EDIT_PAYMENTS)}
                  >
                    <Text style={dynamicStyleText.editButton}>
                      Edit Manually
                    </Text>
                  </Pressable>
                }
              ></CardHeading>
              {initialized ? (
                data.payments && data.payments.length ? (
                  data.payments.map((p) => <PaymentView payment={p} />)
                ) : (
                  <Text>There are no payments.</Text>
                )
              ) : (
                <View style={styles.loadingContainer}>
                  <LoadingIcon color="black" size={16} />
                  <Text>Creating Invoice</Text>
                </View>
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
                    title="Submit"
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
    marginBottom: 200,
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
  editButton: {
    fontSize: 12,
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    paddingVertical: 5,
    justifyContent: "center",
    alignItems: "center",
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
});

export default BookingPaymentPlan;
