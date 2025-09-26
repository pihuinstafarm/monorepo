import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { DateTime } from "luxon";
import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import IconWithBackground from "./icons/IconWithBackground";
import { _PaymentData, PaymentData } from "@/types";

interface PaymentViewProps {
  payment: _PaymentData;
}

const PaymentView = React.memo(({ payment }: PaymentViewProps) => {
  const colors = useColors();

  const dynamicStylesView = useMemo<DynamicStyleView>(
    () => ({
      container: [
        styles.container,
        {
          backgroundColor: colors.typography50,
        },
      ],
    }),
    [colors]
  );

  const receiverDetailString = useMemo<string>(() => {
    if (!payment.paymentMode) return "Add Payment Method";
    if (payment.paymentMode === "Online") {
      if (payment.bankName && payment.bankAccountNumber) {
        const accNumberEnd = payment.bankAccountNumber.substring(
          payment.bankAccountNumber.length - 4
        );
        return `Online - ${payment.bankName} ${accNumberEnd}`;
      } else {
        return `Online - No account selected`;
      }
    } else if (payment.paymentMode === "Cash") {
      return `Cash`;
    } else {
      return `No Payment Information`;
    }
  }, [payment]);

  const paymentDateString =
    "Paid on " + DateTime.fromSQL(payment.paymentDate).toFormat("dd LLL yy");

  return (
    <View style={dynamicStylesView.container}>
      <View style={styles.row}>
        <Text style={styles.title}>{payment.paymentType}</Text>
        <Text style={styles.title}>₹ {payment.amount}</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={styles.text}>{receiverDetailString}</Text>
          <View style={styles.row}>
            <IconWithBackground name="check" size={10} />
            <Text style={styles.text}>{paymentDateString}</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    borderRadius: 10,
    padding: 12,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
  },
  flex1: {
    flex: 1,
  },
  text: {
    fontSize: 13,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
});

export default PaymentView;
