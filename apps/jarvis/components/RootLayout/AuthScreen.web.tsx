import React, { useState, useEffect } from "react";
import SignUp from "./SignUp";
import SignIn from "./SignIn";
import { AuthScreens } from "@/types";
import { useUser } from "@/store/userStore.web";
import { StyleSheet, View } from "react-native";
import SimpleAuthScreen from "./SimpleAuthScreen";

const AuthScreen = React.memo(() => {
  // OTPLESS_BEGIN
  // useEffect(() => {
  //   const script = document.createElement("script");
  //   script.id = "otpless-sdk";
  //   script.type = "text/javascript";
  //   script.src = "https://otpless.com/v4/auth.js";
  //   script.dataset.appid = "afpmqd95gt7c2aygtblq";
  //   script.async = true; // Or false, depending on whether you need it to block rendering

  //   document.body.appendChild(script);

  //   return;
  //   // () => {
  //   //   const existingScript = document.getElementById("otpless-sdk");
  //   //   if (existingScript) {
  //   //     document.body.removeChild(existingScript);
  //   //   }
  //   // };
  // }, []);
  // return (
  //   <View style={sytles.center}>
  //     <View id="otpless-login-page"></View>
  //   </View>
  // );
  // OTPLESS_END

  // SIMPLE_AUTH_BEGIN
  return <SimpleAuthScreen />;
  // SIMPLE_AUTH_END
});

const sytles = StyleSheet.create({
  center: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
});

export default AuthScreen;
