import { create } from "zustand";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { usePopup } from "./loadingPopupStore";
import { useEffect } from "react";
import { BankDetail, UserData } from "@/types";
import { UserController } from "@/api/users";
import { api, handleError } from "@/api/api";

interface UserInStore extends UserData {}

interface UserStore {
  user: UserInStore | null;
  storeInitialized: boolean;
  actions: {
    updateUser: (user: UserInStore | null) => void;
  };
}

const useUserStore = create<UserStore>((set) => ({
  user: null,
  storeInitialized: false,
  actions: {
    updateUser: (user) => set((state) => ({ user, storeInitialized: true })),
  },
}));

export const useUser = () => {
  const user = useUserStore((state) => state.user);
  const storeInitialized = useUserStore((state) => state.storeInitialized);
  const actions = useUserStore((state) => state.actions);
  const popup = usePopup();

  const auth = getAuth();

  const reset = async (token?: string) => {
    console.log("Reset function called with token:", !!token);
    // OTPLESS_BEGIN
    // if (token) {
    //   await api.post("/login", { token }).catch(() => {
    //     console.log("Failed to set idToken cookie");
    //   });
    // } else {
    //   const getOtplessSession = (window as any).OTPlessVerifySession as
    //     | (() => Promise<any>)
    //     | undefined;
    //   if (getOtplessSession) {
    //     const session = await retryUntilTimeout<any>(
    //       getOtplessSession,
    //       10000,
    //       "Fetching User session"
    //     );
    //     if (session === undefined) {
    //       return popup.setError("Login Failed...");
    //     }
    //     if (session.success) {
    //       await api
    //         .post("/login", { token: session.sessionToken })
    //         .catch(() => {
    //           console.log("Failed to set token cookie");
    //         });
    //     }
    //   } else {
    //     console.log("OTPless session function not defined.");
    //   }
    // }
    // OTPLESS_END

    // SIMPLE_AUTH_BEGIN
    if (token) {
      await api.post("/login", { token }).catch(() => {
        console.log("Failed to set idToken cookie");
      });
      
      // Only try to get user if we have a token
      await new UserController()
        .getUser()
        .then((res) => {
          actions.updateUser(res.user);
        })
        .catch((err) => {
          actions.updateUser(null);
          const errmsg = handleError(err);
          popup.setError(errmsg);
          console.log(err);
        });
    } else {
      // No token, just initialize the store as not authenticated
      console.log("Setting user to null to initialize store");
      actions.updateUser(null);
    }
    // SIMPLE_AUTH_END
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password).catch((err) => {
      if (err.code) {
        popup.setError(`Login Error:  ${err.code}`);
      } else if (err instanceof Object) {
        popup.setError(err.toString());
      } else {
        popup.setError("Could not sign in.");
      }
    });
  };

  const signUpWithEmail = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password)
      .then((res) => {})
      .catch((err) => {
        if (err.code) {
          popup.setError(`Sign up Error:  ${err.code}`);
        } else if (err instanceof Object) {
          popup.setError(err.toString());
        } else {
          popup.setError("Could not sign in.");
        }
      });
  };

  const searchUserExceptMe = async (query: string) => {
    try {
      if (query === "") {
        return [];
      }
      const res = await new UserController().searchUserExceptMe(query);
      return res;
    } catch (err) {
      popup.setError("Search failed.");
      return [];
    }
  };

  const logout = async () => {
    // OTPLESS_BEGIN
    // await api.post("/logout", { token: "" }).catch(() => {
    //   console.log("Failed to clear token cookie");
    // });
    // let otplessLogout = (window as any).OTPlessLogout;
    // const res = await retryUntilTimeout(otplessLogout, 10000, "Logging out");
    // if (res === undefined) {
    //   return popup.setError("Logout failed");
    // }
    // actions.updateUser(null);
    // OTPLESS_END

    // SIMPLE_AUTH_BEGIN
    await api.post("/logout", { token: "" }).catch(() => {
      console.log("Failed to clear token cookie");
    });
    actions.updateUser(null);
    // SIMPLE_AUTH_END
  };

  const simpleLogin = async (mobileNumber: string) => {
    console.log("userStore: simpleLogin called with mobileNumber:", mobileNumber);
    try {
      console.log("userStore: making API call to /simple-login...");
      await api.post("/simple-login", { mobileNumber }).catch((error) => {
        console.error("userStore: Failed to set mobile number cookie:", error);
      });
      
      console.log("userStore: calling getUser...");
      await new UserController()
        .getUser()
        .then((res) => {
          console.log("userStore: getUser successful, updating user:", res.user);
          actions.updateUser(res.user);
        })
        .catch((err) => {
          console.error("userStore: getUser failed:", err);
          actions.updateUser(null);
          const errmsg = handleError(err);
          popup.setError(errmsg);
          console.log(err);
        });
    } catch (error) {
      console.error("Simple login error:", error);
      throw error;
    }
  };

  const updateProfile = async (data: Partial<UserData>) => {
    try {
      const user = await new UserController().updateProfile(data);
      actions.updateUser(user);
      popup.setSuccess("Profile Updated.");
    } catch (err) {
      const errmsg = handleError(err);
      popup.setError(errmsg);
    }
  };

  return {
    user,
    actions,
    storeInitialized,
    signInWithEmail,
    signUpWithEmail,
    logout,
    reset,
    simpleLogin,
    searchUserExceptMe,
    updateProfile,
  };
};

async function retryUntilTimeout<T>(
  f: () => Promise<T>,
  timeout: number,
  log?: string
): Promise<T | undefined> {
  return new Promise((resolve) => {
    setTimeout(resolve, timeout);
    retryUntilResult<T>(f).then(resolve);
  });
}

async function retryUntilResult<T>(
  f: () => Promise<T>,
  log?: string
): Promise<T> {
  let res: T | undefined;
  while (res === undefined) {
    log && console.log(log);
    res = await new Promise((resolve) => {
      setTimeout(resolve, 200);
      f().then(resolve);
    });
  }
  return res;
}
