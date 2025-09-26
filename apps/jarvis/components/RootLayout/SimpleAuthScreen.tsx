import React, { useState } from "react";
import { StyleSheet, View, Alert, Text } from "react-native";
import Input from "@/components/input/Input";
import ThemedButton from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { useColors } from "@/hooks/useColorScheme";
// SIMPLE_AUTH_APP_BEGIN
import { useUser } from "@/store/userStore";
// SIMPLE_AUTH_APP_END

// WEB_VERSION_BEGIN (COMMENTED OUT)
// import { useUser } from "@/store/userStore.web";
// WEB_VERSION_END
import { SafeAreaView } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const SimpleAuthScreen = React.memo(() => {
  const colors = useColors();
  const { simpleLogin } = useUser();
  const [mobileNumber, setMobileNumber] = useState<string>("");

  const handleLogin = async () => {
    // console.log("SimpleAuthScreen: handleLogin called with mobileNumber:", mobileNumber);
    
    if (!mobileNumber || mobileNumber.length < 10) {
      Alert.alert("Error", "Please enter a valid mobile number");
      return;
    }
    
    try {
      // console.log("SimpleAuthScreen: ng simpleLogin...");
      await simpleLogin(mobileNumber);
      // console.log("SimpleAuthScreen: simpleLogin completed successfully");
    } catch (error) {
      console.error("SimpleAuthScreen: simpleLogin error:", error);
      Alert.alert("Error", "Login failed. Please try again.");
    }
  };

  return (
    <ThemedView style={styles.page}>
      <SafeAreaView style={styles.flex1}>
        <View style={styles.container}>
          <View style={styles.column}>
            <ThemedText style={styles.welcomeText}>Welcome to Jarvis</ThemedText>
            <ThemedText style={styles.subtitleText}>Enter your mobile number to continue</ThemedText>
          </View>
          <View style={styles.column}>
            <Input
              value={mobileNumber}
              updateValue={setMobileNumber}
              label="Mobile Number"
              formatAsPhoneNumber
              placeholder="Enter your mobile number"
              style={styles.input}
            />
            <ThemedButton
              title="Continue"
              backgroundColor={colors.white}
              textColor={colors.black}
              style={styles.button}
              callback={handleLogin}
            />
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  flex1: {
    flex: 1,
    width: "100%",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  column: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 40,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitleText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
  },
  input: {
    width: 300,
    marginBottom: 20,
  },
  button: {
    width: 300,
  },
});

export default SimpleAuthScreen; 