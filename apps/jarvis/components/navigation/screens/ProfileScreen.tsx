import { ThemedView } from "@/components/ThemedView";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { WelcomeHeader } from "../WelcomeHeader";
import ActionList, { ActionListProps } from "@/components/ActionList";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { usePopup } from "@/store/loadingPopupStore";
import { useRouter } from "expo-router";
import { useUser } from "@/store/userStore";

export default function ProfileScreen() {
  const colors = useColors();
  const popup = usePopup();
  const router = useRouter();
  const { logout } = useUser();

  const menuOptions = useMemo<ActionListProps[]>(() => {
    return [
      {
        heading: "Personal Details",
        items: [
          {
            itemHeading: "Profile Information",
            callback: () => {
              router.push("/profile/edit");
            },
          },
          {
            itemHeading: "Manage Bank Accounts",
            callback: () => {
              router.push("/profile/manage-bank-accounts");
            },
          },
        ],
      },
      {
        heading: "Coupons",
        items: [
          {
            itemHeading: "Manage Coupons",
            callback: () => {
              router.push("/user/coupons");
            },
          },
        ],
      },
      {
        heading: "Manage People",
        items: [
          {
            itemHeading: "Manage Customers",
            callback: () => {},
          },
          {
            itemHeading: "Manage Property Managers",
            callback: () => {},
          },
        ],
      },
      {
        heading: "Account",
        items: [
          {
            itemHeading: "Logout",
            callback: () => {
              popup.setConfirm("Are you sure you want to logout?", logout);
            },
          },
        ],
      },
    ];
  }, []);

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
      <WelcomeHeader />
      <View style={styles.container}>
        {menuOptions.map((list, index) => (
          <ActionList heading={list.heading} items={list.items} key={index} />
        ))}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
  },
  container: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
});
