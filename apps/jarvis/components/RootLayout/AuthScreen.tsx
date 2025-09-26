import React, { useState } from "react";
import SignUp from "./SignUp";
import SignIn from "./SignIn";
import { AuthScreens } from "@/types";

const AuthScreen = React.memo(() => {
  const [currentScreen, setCurrentScreen] = useState<AuthScreens>(
    AuthScreens.SIGNIN
  );

  if (currentScreen === AuthScreens.SIGNUP) {
    return <SignUp setCurrentScreen={setCurrentScreen} />;
  }

  return <SignIn setCurrentScreen={setCurrentScreen} />;
});

export default AuthScreen;
