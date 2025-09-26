import { usePopup } from "@/store/loadingPopupStore";
import { useBankDetails, useProperties } from "@/store/propertyStore";
import { useUser } from "@/store/userStore";
import { usePathname, useRouter } from "expo-router";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";
import SimpleAuthScreen from "./SimpleAuthScreen";
import AuthLoader from "./AuthLoader";
import { useBookings } from "@/store/bookingStore";
import { useDateInfo } from "@/store/dateInfoStore";
import AuthScreen from "./AuthScreen";

interface AuthObserverProps {
  children: React.ReactNode;
}

// Redirects away from authorized pages to SignIn if there is no user
const AuthObserver = ({ children }: AuthObserverProps) => {
  const auth = getAuth();
  const { user, storeInitialized, reset: resetUserStore, actions } = useUser();
  const { reset: resetPropertyStore } = useProperties();
  const { reset: resetBankDetailStore } = useBankDetails();
  const { reset: resetBookingStore } = useBookings();
  const { reset: resetDateInfoStore } = useDateInfo();
  const route = usePathname();
  const router = useRouter();
  const popup = usePopup();

  // SIMPLE_AUTH_APP_BEGIN
  useEffect(() => {
    if (storeInitialized) {
      resetPropertyStore(true);
      resetBankDetailStore(true);
      resetBookingStore(true);
      resetDateInfoStore();
    }
  }, [user, storeInitialized]);

  useEffect(() => {
    // Initialize the store for simple authentication
    resetUserStore();
  }, []);
  // SIMPLE_AUTH_APP_END

  // FIREBASE_AUTH_APP_BEGIN (COMMENTED OUT)
  // useEffect(() => {
  //   return onAuthStateChanged(auth, () => {
  //     resetUserStore();
  //   });
  // }, []);

  // useEffect(() => {
  //   if (storeInitialized) {
  //     resetPropertyStore(true);
  //     resetBankDetailStore(true);
  //     resetBookingStore(true);
  //     resetDateInfoStore();
  //   }
  // }, [user, storeInitialized]);

  // useEffect(() => {
  //   if (storeInitialized) {
  //     return;
  //   }
  //   return auth.onAuthStateChanged((user) => {
  //     console.log("auth cb");
  //     if (user) {
  //       resetUserStore();
  //     } else {
  //       actions.updateUser(null);
  //     }
  //   });
  // }, []);
  // FIREBASE_AUTH_APP_END

  // SIMPLE_AUTH_APP_BEGIN
  return storeInitialized ? user ? children : <SimpleAuthScreen /> : <AuthLoader />;
  // SIMPLE_AUTH_APP_END
  
  // FIREBASE_AUTH_APP_BEGIN (COMMENTED OUT)
  // return storeInitialized ? user ? children : <AuthScreen /> : <AuthLoader />;
  // FIREBASE_AUTH_APP_END
};

export default AuthObserver;
