import { BankDetail } from "@/types";
import React, { useMemo } from "react";
import { ThemedCard } from "./ThemedCard";
import CardHeading from "./CardHeading";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";

interface BankAccountCardProps {
  leftSlot?: React.ReactNode;
  updateBankAccount?: (bank: BankDetail) => void;
  bankAccount: BankDetail;
  deleteBankAccount?: (id: BankDetail) => void;
}

const BankAccountCard = React.memo(
  ({
    bankAccount,
    deleteBankAccount,
    leftSlot,
    updateBankAccount,
  }: BankAccountCardProps) => {
    const colors = useColors();

    const dynamicStyles = useMemo<DynamicStyleView>(
      () => ({
        card: [styles.card, { backgroundColor: colors.white }],
      }),
      [colors]
    );

    return (
      <ThemedCard style={dynamicStyles.card}>
        {leftSlot}
        <View style={styles.column}>
          <View style={styles.row}>
            <Text style={styles.heading}>{bankAccount.bankNickname}</Text>
            <View style={styles.buttons}>
              {updateBankAccount && (
                <Pressable onPress={() => updateBankAccount(bankAccount)}>
                  <FontAwesomeIcon
                    size={15}
                    style={styles.icon2}
                    name="pencil"
                  />
                </Pressable>
              )}
              {deleteBankAccount && (
                <Pressable onPress={() => deleteBankAccount(bankAccount)}>
                  <FontAwesomeIcon size={15} style={styles.icon} name="close" />
                </Pressable>
              )}
            </View>
          </View>
          <View>
            <Text style={styles.subtitle}>
              {bankAccount.bankAccountHolderName}
            </Text>
            <Text style={styles.subtitle}>
              {bankAccount.bankName} - {bankAccount.bankAccountNumber}
            </Text>
          </View>
        </View>
      </ThemedCard>
    );
  }
);

const styles = StyleSheet.create({
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    flex: 1,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  card: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    flex: 1,
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: 500,
    marginVertical: 1,
  },
  icon: {
    color: "white",
    backgroundColor: "red",
    padding: 5,
    borderRadius: 5,
  },
  icon2: {
    color: "white",
    backgroundColor: "gray",
    padding: 5,
    borderRadius: 5,
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
  },
  buttons: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
});

export default BankAccountCard;
