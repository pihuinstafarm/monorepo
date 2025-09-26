import { _BookingData, NewBookingData } from "@/types";
import React, { useEffect, useMemo } from "react";
import { View, Pressable, StyleSheet, Text } from "react-native";
import CardHeading from "../CardHeading";
import { ThemedCard } from "../ThemedCard";
import { useBookings } from "@/store/bookingStore";
import { usePopup } from "@/store/loadingPopupStore";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import NumericInput from "../input/NumericInput";
import Input from "../input/Input";
import { displayNumber, parseStringToNumber } from "@/constants/common";

interface InvoiceEditorProps {
  booking: Omit<_BookingData, "customerId">;
  update: (booking: Omit<_BookingData, "customerId">) => void;
}

const InvoiceEditor = React.memo(({ booking, update }: InvoiceEditorProps) => {
  const { createRentCharge } = useBookings();
  const popup = usePopup();
  const colors = useColors();

  const resetRent = () => {
    popup.setConfirm(
      "Are you sure you want to re-calculate rent? All changes will be lost!",
      async () => {
        const rent = await createRentCharge(booking);
        if (rent) {
          update({
            ...booking,
            rentalCharge: rent,
          });
          popup.setSuccess("Rent Updated.");
        } else {
          popup.setError("Failed to get prices.");
        }
      }
    );
  };

  const resetTax = () => {
    const tax = booking.gstPercentage;
    update({
      ...booking,
      gstAmount: Math.ceil(
        (tax * (booking.rentalCharge + booking.extraGuestCharge)) / 100
      ),
    });
  };

  // const updateInvoiceCharge = (charge: Charge) => {
  //   if (charges === null || charges.length === 0) {
  //     update([charge]);
  //   } else {
  //     update(
  //       [...charges.filter((c) => c.id !== charge.id), charge].sort(
  //         sortByChargeType
  //       )
  //     );
  //   }
  // };

  useEffect(() => {
    update({
      ...booking,
      totalDiscount:
        booking.ownerDiscount +
        booking.multipleNightsDiscount +
        booking.couponDiscount,
      netOwnerRevenue:
        booking.rentalCharge +
        booking.extraGuestCharge -
        booking.ownerDiscount -
        booking.multipleNightsDiscount -
        booking.couponDiscount -
        booking.otaCommission -
        booking.paymentGatewayCharge,
    });
  }, [
    booking.ownerDiscount,
    booking.multipleNightsDiscount,
    booking.couponDiscount,
    booking.rentalCharge,
    booking.extraGuestCharge,
    booking.otaCommission,
    booking.paymentGatewayCharge,
  ]);

  const dynamicStyleText = useMemo<DynamicStyleText>(() => {
    return {
      editButton: [styles.editButton, { color: colors.info400 }],
    };
  }, [colors]);

  return (
    <View style={styles.formContainer}>
      <ThemedCard style={styles.container}>
        <CardHeading
          title="Rent"
          rightSlot={
            <Pressable onPress={resetRent}>
              <Text style={dynamicStyleText.editButton}>Re-calculate</Text>
            </Pressable>
          }
        ></CardHeading>
        <View style={styles.column}>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Rental Charge</Text>
              <Input
                value={displayNumber(booking.rentalCharge)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    rentalCharge: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Extra Guest Charge</Text>
              <Input
                value={displayNumber(booking.extraGuestCharge)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    extraGuestCharge: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
        </View>
      </ThemedCard>
      <ThemedCard style={styles.container}>
        <CardHeading
          title="Taxes"
          rightSlot={
            <Pressable onPress={resetTax}>
              <Text style={dynamicStyleText.editButton}>Re-calculate</Text>
            </Pressable>
          }
        ></CardHeading>
        <View style={styles.column}>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>GST Percentage</Text>
              <Input
                value={displayNumber(booking.gstPercentage)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    gstPercentage: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>GST Amount</Text>
              <Input
                value={displayNumber(booking.gstAmount)}
                updateValue={(d) =>
                  update({ ...booking, gstAmount: parseStringToNumber(d) || 0 })
                }
              />
            </View>
          </View>
        </View>
      </ThemedCard>
      <ThemedCard style={styles.container}>
        <CardHeading title="Discounts"></CardHeading>
        <View style={styles.column}>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Owner's Discount</Text>
              <Input
                value={displayNumber(booking.ownerDiscount)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    ownerDiscount: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Multiple Nights Discount</Text>
              <Input
                value={displayNumber(booking.multipleNightsDiscount)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    multipleNightsDiscount: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Coupon Discount</Text>
              <Input
                value={displayNumber(booking.couponDiscount)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    couponDiscount: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Total Discount</Text>
              <Text style={styles.bold}>₹ {booking.totalDiscount}</Text>
            </View>
          </View>
        </View>
      </ThemedCard>
      <ThemedCard style={styles.container}>
        <CardHeading title="Commissions"></CardHeading>
        <View style={styles.column}>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>OTA Commission</Text>
              <Input
                value={displayNumber(booking.otaCommission)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    otaCommission: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Payment gateway Charge</Text>
              <Input
                value={displayNumber(booking.paymentGatewayCharge)}
                updateValue={(d) =>
                  update({
                    ...booking,
                    paymentGatewayCharge: parseStringToNumber(d) || 0,
                  })
                }
              />
            </View>
          </View>
          <View>
            <View style={styles.row}>
              <Text style={styles.label}>Net Owner Revenue</Text>
              <Text style={styles.bold}>{booking.netOwnerRevenue}</Text>
            </View>
          </View>
        </View>
      </ThemedCard>
    </View>
  );
});

const styles = StyleSheet.create({
  formContainer: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    gap: 15,
  },
  container: {
    padding: 20,
    paddingTop: 10,
  },
  editButton: {
    fontSize: 12,
  },
  label: {
    fontSize: 14,
    flex: 1,
  },
  bold: {
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 10,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
});

export default InvoiceEditor;
