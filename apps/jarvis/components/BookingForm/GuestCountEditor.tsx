import { BookingData } from "@/types";
import React from "react";
import { StyleSheet, View, Text } from "react-native";
import NumericInput from "../input/NumericInput";

interface GuestCountEditorProps {
  guestCount: Pick<BookingData, "adultCount" | "childrenCount" | "infantCount">;
  update: (
    data: Pick<BookingData, "adultCount" | "childrenCount" | "infantCount">
  ) => void;
}

const GuestCountEditor = React.memo(
  ({ guestCount, update }: GuestCountEditorProps) => {
    return (
      <View style={styles.column}>
        <View>
          <View style={styles.row}>
            <Text style={styles.label}>Adults</Text>
            <NumericInput
              value={guestCount.adultCount}
              updateValue={(d) => update({ ...guestCount, adultCount: d })}
            />
          </View>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Children</Text>
          <NumericInput
            value={guestCount.childrenCount}
            updateValue={(d) => update({ ...guestCount, childrenCount: d })}
          />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Infants</Text>
          <NumericInput
            value={guestCount.infantCount}
            updateValue={(d) => update({ ...guestCount, infantCount: d })}
          />
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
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

export default GuestCountEditor;
