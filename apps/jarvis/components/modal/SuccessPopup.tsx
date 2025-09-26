import React, { useEffect, useRef } from "react";
import ModalContainer from "./ModalContainer";
import LottieView from "lottie-react-native";
import { Animated, Easing, Text, View, StyleSheet } from "react-native";
import {
  LoadingStates,
  useLoadingState,
  usePopup,
} from "@/store/loadingPopupStore";

interface SuccessPopupProps {}

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);

const SuccessPopup = ({}: SuccessPopupProps) => {
  const loadingState = useLoadingState();
  const popup = usePopup();

  // Force Close the modal if it takes longer than 3 seconds
  useEffect(() => {
    const cancelTimeout = setTimeout(popup.hide, 3000);
    return () => clearTimeout(cancelTimeout);
  }, []);

  return (
    <ModalContainer
      style={styles.modal}
      visible={loadingState.state === LoadingStates.SUCCESS}
    >
      {loadingState.state === LoadingStates.SUCCESS && (
        <View style={styles.animationContainer}>
          <AnimatedLottieView
            source={require("../../assets/animations/success-confetti.json")}
            style={{ width: 400 }}
            autoPlay
            speed={3}
            onAnimationFinish={popup.hide}
          />
        </View>
      )}
      <Text style={styles.messageText}>
        {loadingState.successMessage || "Success!"}
      </Text>
    </ModalContainer>
  );
};

const styles = StyleSheet.create({
  modal: {
    padding: 20,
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
    marginTop: 20,
    textAlign: "center",
  },
});

export default SuccessPopup;
