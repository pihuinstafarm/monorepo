import React, { useMemo } from "react";
import { TaxOption } from "@/types";
import { Switch, View, Text, StyleSheet, Pressable } from "react-native";
import CardHeading from "./CardHeading";
import Input from "./input/Input";
import NumericInput from "./input/NumericInput";
import { ThemedCard } from "./ThemedCard";
import { useColors } from "@/hooks/useColorScheme";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import { usePopup } from "@/store/loadingPopupStore";

interface TaxOptionCardProps {
  taxOption: TaxOption;
  updateValue: (t: TaxOption) => void;
  deleteTaxOption: (id: string) => void;
}

const TaxOptionCard = React.memo(
  ({ taxOption, updateValue, deleteTaxOption }: TaxOptionCardProps) => {
    const handleUpdate = (key: keyof TaxOption, data: string) => {
      const num = Number(data);
      if (!Number.isNaN(num)) {
        updateValue({ ...taxOption, [key]: num });
      }
    };

    const colors = useColors();
    const popup = usePopup();

    const handleDelete = () => {
      popup.setConfirm(
        `Are you sure you want to delete the ${taxOption.tax}% tax option?`,
        () => deleteTaxOption(taxOption.id)
      );
    };

    const dynamicTextStyles = useMemo<DynamicStyleText>(() => {
      return {
        label: [
          styles.label,
          {
            color: colors.primary700,
          },
        ],
      };
    }, [colors]);

    return (
      <ThemedCard style={styles.container}>
        <CardHeading
          title={`Booking Amount for ${taxOption.tax}% GST`}
          rightSlot={
            <View style={styles.row}>
              <Pressable onPress={handleDelete}>
                <FontAwesomeIcon size={15} style={styles.icon} name="close" />
              </Pressable>
            </View>
          }
        ></CardHeading>
        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={dynamicTextStyles.label}>Min</Text>
            <Input
              value={taxOption.minBookingAmount.toString()}
              updateValue={(d) => handleUpdate("minBookingAmount", d)}
            ></Input>
          </View>
          <View style={styles.column}>
            <Text style={dynamicTextStyles.label}>Max</Text>
            <Input
              value={taxOption.maxBookingAmount.toString()}
              updateValue={(d) => handleUpdate("maxBookingAmount", d)}
            ></Input>
          </View>
        </View>
      </ThemedCard>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 15,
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
    flex: 1,
    flexDirection: "column",
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
  label: {
    fontSize: 14,
    marginLeft: 2,
    marginBottom: 2,
  },
  icon: {
    color: "white",
    backgroundColor: "red",
    padding: 5,
    borderRadius: 5,
  },
});

export default TaxOptionCard;
