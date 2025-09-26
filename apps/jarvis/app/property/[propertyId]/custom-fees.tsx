import CardHeading from "@/components/CardHeading";
import Input from "@/components/input/Input";
import ModalContainer from "@/components/modal/ModalContainer";
import EditFeeCard from "@/components/property/EditFeeCard";
import PropertyDetailLayout from "@/components/property/PropertyLayout";
import SectionHeading from "@/components/SectionHeading";
import ThemedButton from "@/components/ThemedButton";
import { ThemedCard } from "@/components/ThemedCard";
import { PropertyController } from "@/api/properties";
import { defaultFreeGuestLimitInPropertyFees } from "@/api/queries";
import { usePopup } from "@/store/loadingPopupStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { randomUUID } from "expo-crypto";
import { sortById } from "@/constants/common";
import { CustomFeesData } from "@/types";
import { useProperties } from "@/store/propertyStore";
import { useCurrentProperty } from "@/hooks/useCurrentProperty";

interface FeesData {
  cleaningFee: number | null;
  petFee: number | null;
  extraGuestLimit: number | null;
  extraGuestFee: number | null;
}

const CustomFeesPage = () => {
  const router = useRouter();
  const [loaded, setLoaded] = useState<boolean>(false);
  const [fees, _updateData] = useState<FeesData>({
    cleaningFee: null,
    petFee: null,
    extraGuestLimit: 8,
    extraGuestFee: null,
  });

  const [customFees, _updateCustomFees] = useState<CustomFeesData[]>([]);
  const [showCreateFeeModal, setShowCreateFeeModal] = useState<boolean>(false);
  const [newFeeName, setNewFeeName] = useState<string>("");
  const property = useCurrentProperty();
  const popup = usePopup();
  // const { getPropertyFees, savePropertyFees } = useProperties();

  const updateData = (key: keyof FeesData, d: string | null) => {
    if (d === null) {
      _updateData({ ...fees, [key]: null });
    } else {
      const num = Number(d);
      if (!Number.isNaN(num)) {
        _updateData({ ...fees, [key]: num });
      }
    }
  };

  const loadData = async () => {
    if (loaded) return;
    if (!property) return;
    // const res = await getPropertyFees(property.id);
    // if (res) {
    //   let feesData: FeesData = { ...fees };
    //   let customFeesData: CustomFeesData[] = [];
    //   res.forEach((row) => {
    //     if (row.title === "Cleaning Fee") {
    //       feesData.cleaningFee = row.price;
    //     } else if (row.title === "Pet Fee") {
    //       feesData.petFee = row.price;
    //     } else if (row.title === "Extra Guest Fee") {
    //       feesData.extraGuestFee = row.price;
    //       feesData.extraGuestLimit = row.freeGuestLimit;
    //     } else {
    //       customFeesData.push({
    //         id: row.id,
    //         title: row.title,
    //         price: row.price,
    //         isPerGuest: row.isPerGuest,
    //         freeGuestLimit: row.freeGuestLimit,
    //       });
    //     }
    //   });
    //   _updateData(feesData);
    //   _updateCustomFees(customFeesData.sort(sortById));
    // }
  };

  useEffect(() => {
    if (property) {
      loadData();
      setLoaded(true);
    }
  }, [property, loaded]);

  const createNewFee = async () => {
    _updateCustomFees([
      ...customFees,
      {
        id: randomUUID(),
        title: newFeeName,
        price: null,
        freeGuestLimit: defaultFreeGuestLimitInPropertyFees,
        isPerGuest: false,
      },
    ]);
    handleSave();
    setShowCreateFeeModal(false);
  };

  const deleteFee = (id: string) => {
    _updateCustomFees([...customFees.filter((c) => c.id !== id)]);
  };

  const cancel = async () => {
    setShowCreateFeeModal(false);
    setNewFeeName("");
  };

  const handleSave = async () => {
    const newFees: CustomFeesData[] = [...customFees];
    if (!property) return popup.setError("This property does not exist.");
    // Checking for null is required because fee can be 0 also which is handled separately
    if (fees.cleaningFee !== null) {
      newFees.push({
        id: randomUUID(),
        title: "Cleaning Fee",
        price: fees.cleaningFee,
        freeGuestLimit: null,
        isPerGuest: false,
      });
    }
    if (fees.petFee !== null) {
      newFees.push({
        id: randomUUID(),
        title: "Pet Fee",
        price: fees.petFee,
        freeGuestLimit: null,
        isPerGuest: false,
      });
    }
    if (fees.extraGuestFee !== null) {
      newFees.push({
        id: randomUUID(),
        title: "Extra Guest Fee",
        price: fees.extraGuestFee,
        freeGuestLimit: fees.extraGuestLimit,
        isPerGuest: true,
      });
    }
    // await savePropertyFees(property.id, newFees);
  };

  return (
    <PropertyDetailLayout
      backButtonCallback={() => router.replace(`/property/${property?.id}`)}
    >
      <View style={styles.page}>
        <SectionHeading
          title="Custom Fees"
          rightSlot={
            <View style={styles.row}>
              <ThemedButton
                title="New"
                callback={async () => setShowCreateFeeModal(true)}
              />
              <ThemedButton title="Save" callback={handleSave} />
            </View>
          }
        ></SectionHeading>
        <EditFeeCard
          title="Cleaning Fee"
          amount={fees.cleaningFee}
          enabled={fees.cleaningFee !== null}
          updateAmount={(d) => updateData("cleaningFee", d.toString())}
          toggle={() =>
            updateData("cleaningFee", fees.cleaningFee === null ? "0" : null)
          }
        />
        {/* <EditFeeCard
          title="Extra Guest Fee"
          amount={fees.extraGuestFee}
          enabled={fees.extraGuestFee !== null}
          freeGuestLimit={
            fees.extraGuestLimit !== null ? fees.extraGuestLimit : undefined
          }
          updateAmount={(d) => updateData("extraGuestFee", d.toString())}
          toggle={() =>
            updateData(
              "extraGuestFee",
              fees.extraGuestFee === null ? "0" : null
            )
          }
          updateGuestLimit={(d) =>
            updateData("extraGuestLimit", d == null ? null : d.toString())
          }
        /> */}
        <EditFeeCard
          title="Pet Fee"
          amount={fees.petFee}
          enabled={fees.petFee !== null}
          updateAmount={(d) => updateData("petFee", d.toString())}
          toggle={() => updateData("petFee", fees.petFee === null ? "0" : null)}
        />
        {customFees.map((cf) => (
          <EditFeeCard
            key={cf.id}
            title={cf.title}
            amount={cf.price}
            enabled={cf.price !== null}
            freeGuestLimit={cf.freeGuestLimit}
            updateAmount={(d) => {
              _updateCustomFees(
                [
                  ...customFees.filter((x) => x.id !== cf.id),
                  { ...cf, price: d },
                ].sort(sortById)
              );
            }}
            toggle={() =>
              _updateCustomFees(
                [
                  ...customFees.filter((x) => x.id !== cf.id),
                  { ...cf, price: cf.price === null ? 0 : null },
                ].sort(sortById)
              )
            }
            updateGuestLimit={(d) =>
              _updateCustomFees(
                [
                  ...customFees.filter((x) => x.id !== cf.id),
                  { ...cf, freeGuestLimit: d },
                ].sort(sortById)
              )
            }
            deleteFee={() =>
              popup.setConfirm(
                `Are you sure you want to remove ${cf.title}?`,
                () => deleteFee(cf.id)
              )
            }
          />
        ))}
      </View>
      <ModalContainer visible={showCreateFeeModal}>
        <ThemedCard style={styles.card}>
          <CardHeading title="New fee title" />
          <Input value={newFeeName} updateValue={setNewFeeName} />
          <View style={styles.row}>
            <View style={styles.flex1}>
              <ThemedButton title="Cancel" callback={cancel} />
            </View>
            <View style={styles.flex1}>
              <ThemedButton title="Add New Fee" callback={createNewFee} />
            </View>
          </View>
        </ThemedCard>
      </ModalContainer>
    </PropertyDetailLayout>
  );
};

const styles = StyleSheet.create({
  page: {
    margin: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  container: {
    display: "flex",
    flexDirection: "column",
    padding: 20,
    gap: 20,
  },

  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  flex1: { flex: 1 },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
  input: {
    textAlign: "right",
  },
  card: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
});

export default CustomFeesPage;
