import React from "react";
import { StyleSheet, Switch, View, Text, Pressable } from "react-native";
import CardHeading from "../CardHeading";
import Input from "../input/Input";
import NumericInput from "../input/NumericInput";
import { ThemedCard } from "../ThemedCard";
import { usePopup } from "@/store/loadingPopupStore";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { defaultFreeGuestLimitInPropertyFees } from "@/api/queries";
import { Colors } from "@/constants/Colors";

interface EditFeeCardProps {
  title: string;
  amount: number | null;
  enabled: boolean;
  freeGuestLimit?: number | null; // undefined means fees is not depended on number of guests
  toggle: () => void;
  updateAmount: (data: number) => void;
  updateGuestLimit?: (data: number | null) => void;
  deleteFee?: () => void;
}

const EditFeeCard = React.memo(
  ({
    title,
    amount,
    freeGuestLimit,
    enabled,
    toggle,
    updateAmount,
    updateGuestLimit,
    deleteFee,
  }: EditFeeCardProps) => {
    const popup = usePopup();

    const handleAmountUpdate = (d: string) => {
      const num = Number(d);
      if (!Number.isNaN(num)) {
        updateAmount(num);
      }
    };

    const handleGuestUpdate = (d: number) => {
      if (!updateGuestLimit) {
        popup.setError(`Update function for guest limit required for ${title}`);
      }
      updateGuestLimit && updateGuestLimit(d);
    };

    return (
      <ThemedCard style={styles.container}>
        <CardHeading
          title={title}
          rightSlot={
            <View style={styles.row}>
              <Switch value={enabled} onValueChange={toggle}></Switch>
              {deleteFee && (
                <Pressable onPress={deleteFee}>
                  <FontAwesomeIcon size={15} style={styles.icon} name="close" />
                </Pressable>
              )}
            </View>
          }
        ></CardHeading>
        {enabled && (
          <View style={styles.column}>
            <View style={styles.row}>
              {updateGuestLimit && (
                <BouncyCheckbox
                  size={20}
                  text="Fee applied per each guest"
                  fillColor={Colors.light.tertiary400}
                  isChecked={freeGuestLimit !== null}
                  textComponent={
                    <Text style={styles.checkboxText}>
                      Fee applied per each guest
                    </Text>
                  }
                  onPress={() =>
                    updateGuestLimit(
                      freeGuestLimit === null
                        ? defaultFreeGuestLimitInPropertyFees
                        : null
                    )
                  }
                  useBuiltInState={false}
                />
              )}
            </View>
            {freeGuestLimit && (
              <View style={styles.row}>
                <Text style={styles.text}>Free Guest Limit</Text>
                <NumericInput
                  value={freeGuestLimit}
                  updateValue={handleGuestUpdate}
                />
              </View>
            )}
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={styles.text}>
                  {!freeGuestLimit ? "Per Stay" : "Per Guest"}
                </Text>
              </View>
              <Input
                style={styles.input}
                value={amount?.toString()}
                updateValue={handleAmountUpdate}
              ></Input>
            </View>
          </View>
        )}
      </ThemedCard>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 20,
  },

  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
  input: {
    textAlign: "right",
    maxWidth: 150,
  },
  justifyRight: {
    justifyContent: "flex-end",
  },
  icon: {
    color: "white",
    backgroundColor: "red",
    padding: 5,
    borderRadius: 5,
  },
  checkboxText: {
    fontSize: 15,
    marginLeft: 10,
  },
  flex1: {
    flex: 1,
  },
});

export default EditFeeCard;
