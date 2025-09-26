import React from "react";
import ModalContainer from "./ModalContainer";
import { Text, View, StyleSheet, Button } from "react-native";
import {
  LoadingStates,
  useLoadingState,
  usePopup,
} from "@/store/loadingPopupStore";

interface ConfirmActionPopupProps {
  callback?: () => void;
}

const ConfirmActionPopup = ({}: ConfirmActionPopupProps) => {
  const loadingState = useLoadingState();
  const popup = usePopup();

  const handleConfirm = () => {
    if (loadingState.callback) {
      try {
        loadingState.callback();
      } catch (err) {
        popup.hide();
        throw err;
      }
    }
    popup.hide();
  };

  const handleCancel = () => {
    popup.hide();
  };

  return (
    <ModalContainer
      style={styles.modal}
      visible={loadingState.state === LoadingStates.CONFIRM}
    >
      <Text style={styles.messageText}>
        {loadingState.confirmMessage || "Are you sure?"}
      </Text>
      <View style={styles.row}>
        <Button title="Cancel" onPress={handleCancel}></Button>
        <Button title="OK" onPress={handleConfirm} />
      </View>
    </ModalContainer>
  );
};

const styles = StyleSheet.create({
  modal: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  messageText: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },
  button: {},
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});

export default ConfirmActionPopup;
