// import CardHeading from "@/components/CardHeading";
// import Input from "@/components/input/Input";
// import ModalContainer from "@/components/modal/ModalContainer";
// import PropertyDetailLayout from "@/components/property/PropertyLayout";
// import SectionHeading from "@/components/SectionHeading";
// import TaxOptionCard from "@/components/TaxOptionCard";
// import ThemedButton from "@/components/ThemedButton";
// import { ThemedCard } from "@/components/ThemedCard";
// import { TaxOption } from "@/types";
// import { usePopup } from "@/store/loadingPopupStore";

// import { randomUUID } from "@/lib/crypto";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import React, { useEffect, useState } from "react";
// import { StyleSheet, View, Text, Switch } from "react-native";
// import { PropertyController } from "@/api/properties";
// import { useCurrentProperty } from "@/hooks/useCurrentProperty";
// import { useProperties } from "@/store/propertyStore";

// const defaultTaxOptions: TaxOption[] = [
//   { id: randomUUID(), tax: 5, minBookingAmount: 0, maxBookingAmount: 10000 },
//   {
//     id: randomUUID(),
//     tax: 12,
//     minBookingAmount: 10000,
//     maxBookingAmount: 25000,
//   },
//   {
//     id: randomUUID(),
//     tax: 18,
//     minBookingAmount: 25000,
//     maxBookingAmount: 10000000,
//   },
// ];

// const sortByTax = (t1: TaxOption, t2: TaxOption) => t1.tax - t2.tax;

// const GstOptionsPage = () => {
//   const router = useRouter();
//   const [taxOptions, setTaxOptions] = useState<TaxOption[]>([]);
//   const [newTaxAmount, _setNewTaxAmount] = useState<number>(0);
//   const [showNewTaxModal, setShowNewTaxModal] = useState<boolean>(false);
//   const property = useCurrentProperty();
//   const { getTaxOptions, saveTaxOptions } = useProperties();
//   const popup = usePopup();

//   const setNewTaxAmount = (tax: string) => {
//     const num = Number(tax);
//     if (Number.isNaN(num)) return;
//     _setNewTaxAmount(num);
//   };

//   const createNewTaxOption = async () => {
//     if (!newTaxAmount) return popup.setError("Enter valid tax amount.");
//     setTaxOptions(
//       [
//         ...taxOptions,
//         {
//           id: randomUUID(),
//           tax: newTaxAmount,
//           minBookingAmount: 0,
//           maxBookingAmount: 0,
//         },
//       ].sort(sortByTax)
//     );
//     setShowNewTaxModal(false);
//     _setNewTaxAmount(0);
//   };

//   const handleSave = async () => {
//     if (!property) {
//       return popup.setError("This property does not exist.");
//     }
//     await saveTaxOptions(property.id, taxOptions).then((res) => {
//       if (res) {
//         setTaxOptions(res);
//       }
//     });
//   };

//   const closeModal = async () => {
//     setShowNewTaxModal(false);
//     setNewTaxAmount("");
//   };

//   const deleteTaxOption = (id: string) => {
//     setTaxOptions([...taxOptions.filter((t) => t.id !== id).sort(sortByTax)]);
//   };

//   const handleUpdate = (taxOption: TaxOption) => {
//     setTaxOptions(
//       [...taxOptions.filter((t) => t.tax !== taxOption.tax), taxOption].sort(
//         sortByTax
//       )
//     );
//   };

//   useEffect(() => {
//     // Only load when propertyId is defined and taxOptions is empty
//     if (!property || taxOptions.length > 0) return;
//     getTaxOptions(property.id).then((res) => {
//       if (res) {
//         setTaxOptions(res);
//       }
//     });
//   }, [property]);

//   return (
//     <PropertyDetailLayout
//       backButtonCallback={() => router.replace(`/property/${property?.id}`)}
//     >
//       <View style={styles.page}>
//         <SectionHeading
//           title="GST Options"
//           rightSlot={
//             <View style={styles.row}>
//               <ThemedButton
//                 title="New"
//                 callback={async () => setShowNewTaxModal(true)}
//               />
//               <ThemedButton title="Save" callback={handleSave} />
//             </View>
//           }
//         ></SectionHeading>
//         <View style={styles.column}>
//           {taxOptions.map((taxOption) => (
//             <TaxOptionCard
//               key={taxOption.id}
//               taxOption={taxOption}
//               updateValue={handleUpdate}
//               deleteTaxOption={deleteTaxOption}
//             />
//           ))}
//         </View>
//       </View>
//       <ModalContainer visible={showNewTaxModal}>
//         <ThemedCard style={styles.card}>
//           <CardHeading title="Enter Tax Amount" />
//           <Input
//             value={newTaxAmount.toString()}
//             updateValue={setNewTaxAmount}
//           />
//           <View style={styles.row}>
//             <View style={styles.flex1}>
//               <ThemedButton title="Cancel" callback={closeModal} />
//             </View>
//             <View style={styles.flex1}>
//               <ThemedButton
//                 title="Add Tax Option"
//                 callback={createNewTaxOption}
//               />
//             </View>
//           </View>
//         </ThemedCard>
//       </ModalContainer>
//     </PropertyDetailLayout>
//   );
// };

// const styles = StyleSheet.create({
//   page: {
//     margin: 20,
//     display: "flex",
//     flexDirection: "column",
//     gap: 20,
//   },
//   container: {
//     display: "flex",
//     flexDirection: "column",
//     padding: 20,
//     gap: 20,
//   },

//   row: {
//     display: "flex",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 10,
//   },
//   column: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 15,
//   },
//   text: {
//     fontSize: 16,
//     fontWeight: "bold",
//   },
//   input: {
//     textAlign: "right",
//   },
//   card: {
//     padding: 20,
//   },
//   flex1: {
//     flex: 1,
//   },
// });

// Temporary placeholder component to fix the missing export error
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const GstOptionsPage = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>GST Options - Coming Soon</Text>
      <Text style={styles.subtext}>This feature is currently under development.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default GstOptionsPage;
