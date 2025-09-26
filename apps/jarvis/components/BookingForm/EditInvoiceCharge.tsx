import { useDateInfo } from "@/store/dateInfoStore";
import { Charge } from "@/types";
import React from "react";
import { StyleSheet, View, Text } from "react-native";
import Input from "../input/Input";
import { parseStringToNumber } from "@/constants/common";

interface EditInvoiceChargeProps {
  charge: Charge;
  disableAmountEditing?: boolean;
  update: (c: Charge) => void;
}

const EditInvoiceCharge = React.memo(
  ({ charge, update, disableAmountEditing }: EditInvoiceChargeProps) => {
    return (
      <View style={styles.column}>
        <Input
          label="Title"
          labelStyle={styles.input}
          value={charge.title}
          updateValue={(d) => update({ ...charge, title: d })}
        />
        <View>
          {disableAmountEditing ? (
            <View style={styles.row}>
              <Text style={styles.amountText}>Amount</Text>
              <Text style={styles.amountText}>₹ {charge.amount}</Text>
            </View>
          ) : (
            <Input
              label="Amount"
              labelStyle={styles.input}
              value={charge.amount === 0 ? "" : charge.amount.toString()}
              updateValue={(d) =>
                update({ ...charge, amount: parseStringToNumber(d) || 0 })
              }
              inputMode="numeric"
            />
          )}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  text: {
    fontSize: 16,
  },
  input: {
    color: "black",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 5,
  },
  amountText: {
    fontSize: 18,
  },
});

export default EditInvoiceCharge;
