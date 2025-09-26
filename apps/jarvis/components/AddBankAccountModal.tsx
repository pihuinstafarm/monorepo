import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import CardHeading from "./CardHeading";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import Input from "./input/Input";
import ModalContainer from "./modal/ModalContainer";
import ThemedButton from "./ThemedButton";
import { ThemedCard } from "./ThemedCard";
import { randomUUID } from "@/lib/crypto";
import { BankDetail } from "@/types";
import { useBankDetails } from "@/store/propertyStore";
import { DynamicStyleText } from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import ErrorAlert from "./alerts/Alert";

interface AddBankAccountModalProps {
  data?: BankDetail;
  showModal: boolean;
  update?: (data: BankDetail) => void;
  hide: () => void;
}

const AddBankAccount = React.memo(
  ({ showModal, hide, data, update }: AddBankAccountModalProps) => {
    const colors = useColors();
    const bankDetails = useBankDetails();
    const [error, setError] = useState<string | null>(null);
    const [newBankAccountDetail, _setNewBankAccountDetail] =
      useState<BankDetail>({
        id: randomUUID(),
        bankName: "",
        bankAccountHolderName: "",
        bankAccountNumber: "",
        bankIfsc: "",
        bankNickname: "",
      });

    const handleSubmit = async () => {
      if (data) {
        update && update(newBankAccountDetail);
      } else {
        await addNewBankAccount();
      }
      hide();
    };

    const addNewBankAccount = async () => {
      if (!newBankAccountDetail.bankName) return setError("Enter Bank name.");
      if (!newBankAccountDetail.bankAccountHolderName)
        return setError("Enter Bank account holder name.");
      if (!newBankAccountDetail.bankAccountNumber)
        return setError("Enter Bank account number.");
      if (!newBankAccountDetail.bankIfsc)
        return setError("Enter Bank account IFSC code.");
      if (!newBankAccountDetail.bankNickname)
        return setError("Enter a nickname for the account.");

      try {
        await bankDetails.saveBankDetails([
          ...bankDetails.bankDetails,
          newBankAccountDetail,
        ]);
      } catch (err) {
        if (err instanceof Object) {
          setError(err.toString());
        } else {
          setError("Could not save bank accounts.");
        }
      }
      _setNewBankAccountDetail({
        id: randomUUID(),
        bankName: "",
        bankAccountHolderName: "",
        bankAccountNumber: "",
        bankIfsc: "",
        bankNickname: "",
      });
    };

    const setBankAccountDetail = (key: keyof BankDetail, data: string) => {
      _setNewBankAccountDetail({ ...newBankAccountDetail, [key]: data });
    };

    const resetNewAccountDetail = () => {
      hide();
      _setNewBankAccountDetail({
        id: randomUUID(),
        bankName: "",
        bankAccountHolderName: "",
        bankAccountNumber: "",
        bankIfsc: "",
        bankNickname: "",
      });
    };

    useEffect(() => {
      if (data) {
        _setNewBankAccountDetail(data);
      }
    }, [data]);

    const dynamicStylesText = useMemo<DynamicStyleText>(
      () => ({
        icon: [styles.icon, { backgroundColor: colors.tertiary400 }],
      }),
      [colors]
    );

    return (
      <ModalContainer visible={showModal}>
        <ThemedCard style={styles.card}>
          <CardHeading
            title={data ? "Edit Bank Account" : "New Bank Account"}
            rightSlot={
              <Pressable onPress={resetNewAccountDetail}>
                <FontAwesomeIcon
                  size={15}
                  style={dynamicStylesText.icon}
                  name="close"
                />
              </Pressable>
            }
          />
          <Input
            value={newBankAccountDetail.bankName || ""}
            updateValue={(d) => setBankAccountDetail("bankName", d)}
            placeholder="Bank Name"
          />
          <Input
            value={newBankAccountDetail.bankAccountHolderName || ""}
            updateValue={(d) =>
              setBankAccountDetail("bankAccountHolderName", d)
            }
            placeholder="Account Holder Name"
          />
          <Input
            value={newBankAccountDetail.bankAccountNumber || ""}
            updateValue={(d) => setBankAccountDetail("bankAccountNumber", d)}
            placeholder="Account Number"
          />
          <Input
            value={newBankAccountDetail.bankIfsc || ""}
            updateValue={(d) => setBankAccountDetail("bankIfsc", d)}
            placeholder="IFSC"
          />
          <Input
            value={newBankAccountDetail.bankNickname || ""}
            updateValue={(d) => setBankAccountDetail("bankNickname", d)}
            placeholder="Nickname"
          />
          {error && <ErrorAlert message={error} />}
          <ThemedButton title="Save" callback={handleSubmit} />
        </ThemedCard>
      </ModalContainer>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    padding: 20,
  },
  icon: {
    borderRadius: 100,
    color: "white",
    paddingVertical: 3,
    paddingHorizontal: 5,
  },
});

export default AddBankAccount;
