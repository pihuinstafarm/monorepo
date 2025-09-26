import DecoratorText from "@/components/DecoratorText";
import Input from "@/components/input/Input";
import ThemedButton from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { useUser } from "@/store/userStore";
import { Link } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { AuthScreens } from "@/types";

interface SignInProps {
  setCurrentScreen: (screen: AuthScreens) => void;
}

const SignIn = React.memo(({ setCurrentScreen }: SignInProps) => {
  const colors = useColors();
  const { signInWithEmail } = useUser();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const dynamicStyles = useMemo<DynamicStyleView>(() => {
    return {
      page: [
        styles.page,
        {
          backgroundColor: colors.warning500,
        },
      ],
    };
  }, [colors]);

  return (
    <ThemedView style={dynamicStyles.page}>
      <SafeAreaView style={styles.flex1}>
        <View style={styles.container}>
          <View style={styles.column}>
            <DecoratorText message={["Lets", "get you", "Signed in"]} />
            <Pressable onPress={() => setCurrentScreen(AuthScreens.SIGNUP)}>
              <Text style={styles.linkText}>Create a new Account instead?</Text>
            </Pressable>
          </View>
          <View style={styles.column}>
            <Input
              value={email}
              updateValue={setEmail}
              label="Email"
              style={styles.input}
              inputProps={{ autoComplete: "email" }}
            />
            <Input
              value={password}
              updateValue={setPassword}
              label="Password"
              style={styles.input}
              inputProps={{
                autoComplete: "password",
                secureTextEntry: true,
              }}
            />
            <ThemedButton
              title="Submit"
              backgroundColor={colors.white}
              textColor={colors.black}
              style={styles.button}
              callback={async () => {
                await signInWithEmail(email, password);
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  flex1: { flex: 1 },
  container: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    flex: 1,
    justifyContent: "space-between",
  },
  button: {
    color: "black",
  },
  input: { color: "white" },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
    minHeight: 200,
  },
  linkText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
    textDecorationLine: "underline",
  },
});

export default SignIn;
