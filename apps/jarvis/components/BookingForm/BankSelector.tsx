import { BankDetail } from "@/types";
import React, { useEffect, useMemo, useState } from "react";
import Select from "../input/Select";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useBankDetails } from "@/store/propertyStore";
import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Ionicon } from "../icons/Ionicon";
import ModalContainer from "../modal/ModalContainer";
import { ThemedCard } from "../ThemedCard";
import CardHeading from "../CardHeading";
import BankAccountCard from "../BankAccountCard";
import ThemedButton from "../ThemedButton";
import AddBankAccount from "../AddBankAccountModal";
import BouncyCheckbox from "react-native-bouncy-checkbox";

interface BankSelectorProps {
  value: BankDetail | undefined;
  updateValue: (bankDetail: Omit<BankDetail, "id"> | undefined) => void;
}

const BankSelector = React.memo(({ value, updateValue }: BankSelectorProps) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showNewBankModal, _setShowNewBankModal] = useState<boolean>(false);
  const { bankDetails } = useBankDetails();
  const [selectedBank, setSelectedBank] = useState<BankDetail>();
  const colors = useColors();

  const handleUpdate = async (bank: BankDetail) => {
    if (selectedBank && selectedBank.id === bank.id) {
      setSelectedBank(undefined);
    } else {
      setSelectedBank(bank);
    }
  };

  const handleSubmit = async () => {
    updateValue({
      bankName: selectedBank?.bankName || null,
      bankIfsc: selectedBank?.bankIfsc || null,
      bankAccountHolderName: selectedBank?.bankAccountHolderName || null,
      bankAccountNumber: selectedBank?.bankAccountNumber || null,
      bankNickname: selectedBank?.bankNickname || null,
    });
    setShowModal(false);
  };

  const openBankModal = async () => {
    setShowModal(false);
    _setShowNewBankModal(true);
  };

  const hideNewBankModal = async () => {
    _setShowNewBankModal(false);
    setShowModal(true);
  };

  useEffect(() => {
    setSelectedBank(value);
  }, []);

  const bankString = useMemo(
    () =>
      value &&
      value.bankName?.length &&
      (value.bankAccountNumber?.length || 0) > 4
        ? `${value.bankName} - ${value.bankAccountNumber?.substring(value.bankAccountNumber.length - 4)}`
        : "Select Bank",
    [value]
  );

  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      container: [styles.container, { borderColor: colors.border200 }],
    }),
    [colors]
  );

  const dynamicStylesText = useMemo<DynamicStyleText>(() => {
    return {
      inputText: [styles.inputText],
      placeholder: [styles.placeholder, { color: "#A3A3A3" }],
    };
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={() => setShowModal(true)}>
        <View style={dynamicStyles.container}>
          <Text
            style={
              value
                ? dynamicStylesText.inputText
                : dynamicStylesText.placeholder
            }
          >
            {bankString}
          </Text>
          <Ionicon name="chevron-down" size={20} />
        </View>
      </Pressable>
      <ModalContainer visible={showModal}>
        <ThemedCard style={styles.card}>
          <CardHeading
            title="Select a Bank Account"
            rightSlot={
              <Pressable onPress={() => setShowModal(false)}>
                <FontAwesomeIcon
                  name="times-circle"
                  size={20}
                ></FontAwesomeIcon>
              </Pressable>
            }
          ></CardHeading>
          <View></View>
          {bankDetails && bankDetails.length ? (
            bankDetails.map((bank) => (
              <View style={styles.row}>
                <BankAccountCard
                  bankAccount={bank}
                  leftSlot={
                    <BouncyCheckbox
                      isChecked={selectedBank && selectedBank.id === bank.id}
                      onPress={() => handleUpdate(bank)}
                      useBuiltInState={false}
                    />
                  }
                />
              </View>
            ))
          ) : (
            <View style={styles.column}>
              <Text>You have no bank account saved.</Text>
              <ThemedButton
                title="Add bank detail"
                callback={openBankModal}
              ></ThemedButton>
            </View>
          )}
          <ThemedButton title="Select" callback={handleSubmit}></ThemedButton>
        </ThemedCard>
      </ModalContainer>
      <AddBankAccount showModal={showNewBankModal} hide={hideNewBankModal} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    minWidth: 150,
    flex: 1,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  inputText: {
    fontSize: 16,
  },
  placeholder: {
    fontSize: 16,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
});

export default BankSelector;
