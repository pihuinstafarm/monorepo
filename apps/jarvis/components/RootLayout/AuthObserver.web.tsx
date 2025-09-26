import { usePopup } from "@/store/loadingPopupStore";
import { useBankDetails, useProperties } from "@/store/propertyStore";
import { useUser } from "@/store/userStore.web";
import { usePathname, useRouter } from "expo-router";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";
import AuthScreen from "./AuthScreen";
import AuthLoader from "./AuthLoader";
import { useBookings } from "@/store/bookingStore";
import { useDateInfo } from "@/store/dateInfoStore";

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

  useEffect(() => {
    console.log("cb");
    if (storeInitialized) {
      resetPropertyStore(true);
      resetBankDetailStore(true);
      resetBookingStore(true);
      resetDateInfoStore();
    }
  }, [user, storeInitialized]);

  useEffect(() => {
    // OTPLESS_BEGIN
    // const authCallback = async (data: any) => {
    //   resetUserStore();
    // };
    // (window as any).otpless = authCallback;
    // resetUserStore();
    // OTPLESS_END

    // SIMPLE_AUTH_BEGIN
    // Initialize the store for simple authentication
    resetUserStore();
    // SIMPLE_AUTH_END
  }, []);

  console.log("AuthObserver state:", { storeInitialized, user: !!user });
  return storeInitialized ? user ? children : <AuthScreen /> : <AuthLoader />;
};

export default AuthObserver;
