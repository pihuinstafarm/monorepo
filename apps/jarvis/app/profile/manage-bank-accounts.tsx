import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColorScheme";

import { ThemedView } from "@/components/ThemedView";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import PageHeading from "@/components/PageHeading";
import ThemedButton from "@/components/ThemedButton";
import { BankDetail } from "@/types";
import { usePopup } from "@/store/loadingPopupStore";
import BankAccountCard from "@/components/BankAccountCard";
import { useBankDetails } from "@/store/propertyStore";
import { useRouter } from "expo-router";
import AddBankAccount from "@/components/AddBankAccountModal";

export default function ManageBankAccountsPage() {
  const colors = useColors();
  const popup = usePopup();
  const [showNewAccountModal, setShowNewAccountModal] =
    useState<boolean>(false);
  const bankDetails = useBankDetails();
  const router = useRouter();
  const [editingBank, setEditingBank] = useState<BankDetail>();

  const updateBankAccount = async (data: BankDetail) => {
    await bankDetails.saveBankDetails(
      bankDetails.bankDetails.map((b) => (b.id === data.id ? data : b))
    );
    setEditingBank(undefined);
  };

  const deleteBankAccount = (bankAccount: BankDetail) => {
    popup.setConfirm(
      `Are you sure you want to delete ${bankAccount.bankNickname}?`,
      async () => {
        await bankDetails.saveBankDetails([
          ...bankDetails.bankDetails.filter((b) => b.id !== bankAccount.id),
        ]);
      }
    );
  };

  const hide = () => {
    setShowNewAccountModal(false);
    setEditingBank(undefined);
  };

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.background50,
        },
      ],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <SafeAreaView style={styles.scrollview}>
        <PageHeading
          title="Manage Bank Accounts"
          backButtonCallback={() => router.replace("/?tab=Profile")}
        />
        <Animated.ScrollView>
          <View style={styles.container}>
            {bankDetails.bankDetails.map((b) => (
              <BankAccountCard
                updateBankAccount={(bank) => {
                  setEditingBank(bank);
                  setShowNewAccountModal(true);
                }}
                bankAccount={b}
                key={b.id}
                deleteBankAccount={deleteBankAccount}
              />
            ))}
          </View>
        </Animated.ScrollView>
        <View style={{ marginHorizontal: 10 }}>
          <ThemedButton
            title="Add New"
            callback={async () => setShowNewAccountModal(true)}
          />
        </View>
        <AddBankAccount
          data={editingBank}
          update={updateBankAccount}
          showModal={showNewAccountModal}
          hide={hide}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  scrollview: {
    flex: 1,
  },
  row: {
    padding: 10,
    display: "flex",
    flexDirection: "row",
    maxWidth: "100%",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    padding: 20,
  },
  container: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingHorizontal: 10,
  },
});
