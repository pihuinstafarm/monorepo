import {
  _PaymentData,
  BankDetail,
  PaymentData,
  paymentModeOptions,
} from "@/types";
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Input from "../input/Input";
import { parseStringToNumber, sortByDate } from "@/constants/common";
import DateInput from "../input/DateInput";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import Select from "../input/Select";
import BankSelector from "./BankSelector";
import { DateTime } from "luxon";

interface EditPaymentProps {
  payment: _PaymentData;
  update: (payments: _PaymentData) => void;
}

const EditPayment = React.memo(({ payment, update }: EditPaymentProps) => {
  const colors = useColors();

  const updateBankAccount = (acc: Omit<BankDetail, "id"> | undefined) => {
    if (payment.paymentMode !== "Online") {
      return console.error(
        "Bank account can be updated only if the transaction type is Online."
      );
    } else {
      update({
        ...payment,
        ...acc,
      });
    }
  };

  const updatePaymentMode = (d: string) => {
    const mode = paymentModeOptions.find((x) => x === d);
    if (mode) {
      update({
        ...payment,
        paymentMode: mode,
      });
    }
  };

  // const updatePaymentStatus = () => {
  //   update({
  //     ...payment,
  //     isPaid: !payment.isPaid,
  //   });
  // };

  const dynamicStylesText = useMemo<DynamicStyleText>(
    () => ({
      input: [styles.input, { borderColor: colors.border200 }],
    }),
    [colors]
  );
  return (
    <View style={styles.container}>
      <DateInput
        value={DateTime.fromSQL(payment.paymentDate).toJSDate()}
        updateValue={(paymentDate) =>
          update({
            ...payment,
            paymentDate: DateTime.fromJSDate(paymentDate).toSQLDate() || "",
          })
        }
        label="Payment Date"
        labelStyle={styles.label}
      />
      <Input
        value={payment.amount ? payment.amount.toString() : ""}
        label="Amount"
        updateValue={(amount) =>
          update({ ...payment, amount: parseStringToNumber(amount) || 0 })
        }
        labelStyle={styles.label}
        inputMode="numeric"
      ></Input>

      <View style={styles.gap2}>
        <Text style={styles.label}>Payment Received by</Text>
        <View style={styles.col}>
          <Select
            value={payment.paymentMode}
            options={["Cash", "Online"]}
            placeholder="Mode"
            updateValue={updatePaymentMode}
          />
          {payment.paymentMode ? (
            payment.paymentMode === "Cash" && false ? (
              <Text style={dynamicStylesText.input}>Select Person</Text>
            ) : payment.paymentMode === "Online" ? (
              <BankSelector value={payment} updateValue={updateBankAccount} />
            ) : null
          ) : null}
        </View>
      </View>
      {/* All payments are always paid. */}
      {/* <View style={styles.isPaidContainer}>
        <BouncyCheckbox
          isChecked={payment.isPaid}
          onPress={updatePaymentStatus}
          useBuiltInState={false}
          fillColor="green"
        />
        <Text style={styles.text}>Payment Received</Text>
      </View> */}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  label: {
    fontSize: 12,
    color: "black",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  text: {
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    minWidth: 150,
    fontSize: 16,
    flex: 1,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  gap2: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    marginTop: 5,
  },
  isPaidContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  col: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
  },
});

export default EditPayment;
