import { create } from "zustand";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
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

  // SIMPLE_AUTH_APP_BEGIN
  const reset = async () => {
    // For simple auth, just initialize the store as not authenticated
    // Don't try to fetch user data without authentication
    // console.log("Setting user to null to initialize store");
    actions.updateUser(null);
  };
  // SIMPLE_AUTH_APP_END

  // FIREBASE_AUTH_APP_BEGIN (COMMENTED OUT)
  // const reset = async () => {
  //   try {
  //     await new UserController().getUser().then((res) => {
  //       actions.updateUser(res.user);
  //     });
  //   } catch (err) {
  //     const errmsg = handleError(err);
  //     popup.setError(errmsg);
  //   }
  // };
  // FIREBASE_AUTH_APP_END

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

  // SIMPLE_AUTH_APP_BEGIN
  const logout = async () => {
    // Clear the manually set cookie header
    delete api.defaults.headers.common['Cookie'];
    actions.updateUser(null);
    // console.log("userStore: logged out and cleared cookie header");
  };
  // SIMPLE_AUTH_APP_END

  // FIREBASE_AUTH_APP_BEGIN (COMMENTED OUT)
  // const logout = async () => {
  //   await signOut(auth).catch((err) => {
  //     if (err.code) {
  //       popup.setError(`Log out Error:  ${err.code}`);
  //     } else if (err instanceof Object) {
  //       popup.setError(err.toString());
  //     } else {
  //       popup.setError("Could not logout.");
  //     }
  //   });
  // };
  // FIREBASE_AUTH_APP_END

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

  // SIMPLE_AUTH_APP_BEGIN
  const simpleLogin = async (mobileNumber: string) => {
    // console.log("userStore: simpleLogin called with mobileNumber:", mobileNumber);
    try {
      // console.log("userStore: making API call to /simple-login...");
      const response = await api.post("/simple-login", { mobileNumber });
      // console.log("userStore: /simple-login response:", response.status);
      
      // For React Native, we need to manually set the cookie header for subsequent requests
      // Since RN doesn't handle cookies automatically like browsers
      api.defaults.headers.common['Cookie'] = `mobileNumber=${mobileNumber}`;
      // console.log("userStore: manually set cookie header for subsequent requests");
      
      // console.log("userStore: calling getUser...");
      await new UserController()
        .getUser()
        .then((res) => {
          // console.log("userStore: getUser successful, updating user:", res.user);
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
  // SIMPLE_AUTH_APP_END

  return {
    user,
    actions,
    storeInitialized,
    signInWithEmail,
    signUpWithEmail,
    logout,
    reset,
    searchUserExceptMe,
    updateProfile,
    // SIMPLE_AUTH_APP_BEGIN
    simpleLogin,
    // SIMPLE_AUTH_APP_END
  };
};

export const getIdToken = async () => {
  const user = getAuth().currentUser;
  if (user) {
    const idToken = await user.getIdToken();
    return idToken;
  }
};
