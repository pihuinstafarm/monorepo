import React, { useEffect, useRef } from "react";
import ModalContainer from "./ModalContainer";
import LottieView from "lottie-react-native";
import { Animated, Easing, Text, View, StyleSheet, Button } from "react-native";
import {
  LoadingStates,
  useLoadingState,
  usePopup,
} from "@/store/loadingPopupStore";

interface ErrorPopupProps {
  info?: boolean;
}

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);

const ErrorPopup = ({ info }: ErrorPopupProps) => {
  const loadingState = useLoadingState();
  const popup = usePopup();

  const handleClick = () => {
    popup.hide();
  };

  return (
    <ModalContainer
      style={styles.modal}
      visible={loadingState.state === LoadingStates.ERROR}
    >
      {loadingState.state === LoadingStates.ERROR && (
        <View style={styles.animationContainer}>
          <AnimatedLottieView
            source={
              loadingState.error?.info
                ? require("../../assets/animations/info.json")
                : require("../../assets/animations/error.json")
            }
            autoPlay
            style={{ width: 125, height: 125 }}
          />
        </View>
      )}
      <Text style={styles.messageText}>
        {loadingState.error?.message || "Something went wrong!"}
      </Text>
      <Button title="OK" onPress={handleClick} />
    </ModalContainer>
  );
};

const styles = StyleSheet.create({
  modal: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  animationContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 100,
  },
  messageText: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  button: {},
});

export default ErrorPopup;
