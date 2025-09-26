import React, { useEffect, useRef } from "react";
import ModalContainer from "./ModalContainer";
import LottieView from "lottie-react-native";
import { Animated, Easing, Text, View, StyleSheet } from "react-native";
import {
  LoadingStates,
  useLoadingState,
  usePopup,
} from "@/store/loadingPopupStore";

interface LoadingPopupProps {}

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);

const LoadingPopup = ({}: LoadingPopupProps) => {
  const loadingState = useLoadingState();

  return (
    <ModalContainer
      style={styles.modal}
      visible={loadingState.state === LoadingStates.LOADING}
    >
      {loadingState.state === LoadingStates.LOADING && (
        <View style={styles.animationContainer}>
          <AnimatedLottieView
            source={require("../../assets/animations/loading.json")}
            style={{ height: 400 }}
            loop
            autoPlay
          />
        </View>
      )}
      <Text style={styles.messageText}>
        {loadingState.loadingMessage || "Loading..."}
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

export default LoadingPopup;
