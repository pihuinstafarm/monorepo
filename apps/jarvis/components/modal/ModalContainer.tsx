import { DynamicStyleView } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import React, { useMemo } from "react";
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  View,
  Text,
  ViewStyle,
  StyleProp,
} from "react-native";

interface ModalContainerProps {
  visible: boolean;
  closeModal?: () => void;
  title?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

const ModalContainer = ({
  visible,
  closeModal,
  title,
  style,
  children,
}: ModalContainerProps) => {
  const colors = useColors();
  const dynamicStylesView = useMemo<DynamicStyleView>(() => {
    return {
      modalView: [
        styles.modalView,
        {
          backgroundColor: colors.background50,
        },
        style,
      ],
    };
  }, [colors]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      style={{ backgroundColor: "rgba(0,0,0,1)" }}
      onRequestClose={closeModal}
    >
      <View style={styles.centeredView}>
        <View style={dynamicStylesView.modalView}>{children}</View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalView: {
    width: "80%",
    maxWidth: 500,
    backgroundColor: "white",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default ModalContainer;
