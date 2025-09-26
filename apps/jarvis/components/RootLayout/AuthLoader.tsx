import LoadingIcon from "@/components/icons/LoadingIcon";
import { LogoText } from "@/components/LogoText";
import RootLayoutWrapper from "@/components/RootLayout/RootLayoutWrapper";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useUser } from "@/store/userStore.web";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { StyleSheet, View } from "react-native";

const AuthLoader = () => {
  const colors = useColors();
  const router = useRouter();

  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      page: [styles.page, { backgroundColor: colors.warning500 }],
    }),
    [colors]
  );

  return (
    <View style={dynamicStyles.page}>
      <LogoText size={50} color={colors.white} />
      <LoadingIcon size={20} />
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    height: "100%",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
});

export default AuthLoader;
