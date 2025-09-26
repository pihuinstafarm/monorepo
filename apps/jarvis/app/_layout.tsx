import { Theme, ThemeProvider } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import LoadingPopupWrapper from "@/components/modal/LoadingPopupWrapper";
import RootLayoutWrapper from "@/components/RootLayout/RootLayoutWrapper";
import AuthObserver from "@/components/RootLayout/AuthObserver";

const fonts: Theme["fonts"] = {
  regular: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  medium: {
    fontFamily: "Inter",
    fontWeight: "500",
  },
  bold: {
    fontFamily: "Inter",
    fontWeight: "600",
  },
  heavy: {
    fontFamily: "Inter",
    fontWeight: "800",
  },
};

const DarkTheme: Theme = {
  dark: true,
  colors: {
    primary: Colors.dark.primary200,
    background: Colors.dark.background50,
    card: Colors.dark.tertiary400,
    text: "rgb(229, 229, 231)",
    border: Colors.dark.border200,
    notification: Colors.dark.info400,
  },
  fonts,
};

const DefaultTheme: Theme = {
  dark: false,
  colors: {
    // primary: 'rgb(0, 122, 255)',
    primary: Colors.light.primary400,
    // background: 'rgb(242, 242, 242)',
    background: Colors.light.background50,
    // card: 'rgb(255, 255, 255)',
    card: Colors.light.tertiary400,
    text: "rgb(28, 28, 30)",
    border: "rgb(216, 216, 216)",
    // notification: 'rgb(255, 59, 48)',
    notification: Colors.light.info400,
  },
  fonts,
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("@/assets/fonts/SpaceMono-Regular.ttf"),
    Jersey25: require("@/assets/fonts/Jersey25-Regular.ttf"),
    Inter: require("@/assets/fonts/Inter-VariableFont_opsz,wght.ttf"),
    Cookie: require("@/assets/fonts/Cookie-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <RootLayoutWrapper>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <LoadingPopupWrapper>
          <AuthObserver>
            <Stack initialRouteName="index">
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen
                name="property/[propertyId]"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/pricing-calendar"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/edit"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/room-detail"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/images"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/default-pricing"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/custom-fees"
                options={{ headerShown: false }}
              />
              {/* <Stack.Screen
                name="property/[propertyId]/gst-options"
                options={{ headerShown: false }}
              /> */}
              <Stack.Screen
                name="property/[propertyId]/block-dates"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/owners"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/managers"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/caretakers"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/discount-plans"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/[propertyId]/discount-plan/[planId]"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="property/new"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="profile/edit"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="profile/manage-bank-accounts"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="booking/[bookingId]"
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="booking/[bookingId]/edit-invoice"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="booking/[bookingId]/edit-payments"
                options={{ headerShown: false }}
              />
              {/* Temporary Testing Pages */}
              <Stack.Screen
                name="upload-image"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="+not-found" />

              <Stack.Screen
                name="calendar/[propertyId]"
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="property/[propertyId]/coupons/[couponId]"
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="property/[propertyId]/coupons"
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="user/coupons"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="user/coupons/[couponId]"
                options={{ headerShown: false }}
              />
            </Stack>
          </AuthObserver>
        </LoadingPopupWrapper>
      </ThemeProvider>
    </RootLayoutWrapper>
  );
}
