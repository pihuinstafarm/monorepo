// import { sortByChargeType } from "@/constants/common";
// import { randomUUID } from "@/lib/crypto";
// import { useProperties } from "@/store/propertyStore";
// import { Charge, ChargeType, isTaxable } from "@/types";
// import React, { useEffect, useState } from "react";
// import { View, StyleSheet, Text } from "react-native";
// import BouncyCheckbox from "react-native-bouncy-checkbox";
// import EditInvoiceCharge from "./EditInvoiceCharge";

// interface EditTaxProps {
//   data: {
//     propertyId: string;
//   };
//   invoiceCharges: Charge[] | null;
//   update: (charges: Charge[]) => void;
// }

// const EditTax = React.memo(
//   ({ data: { propertyId }, invoiceCharges, update }: EditTaxProps) => {
//     const { getTaxPercentage } = useProperties();
//     const taxCharges = invoiceCharges?.filter((c) => c.type === ChargeType.TAX);

//     const taxableCharges = invoiceCharges?.filter(isTaxable);
//     const taxableAmount = taxableCharges?.reduce((ac, c) => ac + c.amount, 0);
//     const [showTaxBreakdown, setShowTaxBreakdown] = useState<boolean>(false);
//     const [taxPercentage, setTaxPercentage] = useState<number>();

//     const updateTaxes = (newCharge: Charge) => {
//       update(
//         [
//           ...(invoiceCharges?.filter((c) => c.type !== ChargeType.TAX) || []),
//           {
//             id: randomUUID(),
//             title: newCharge.title,
//             amount: newCharge.amount,
//             isRefundable: false,
//             type: ChargeType.TAX,
//           },
//         ].sort(sortByChargeType)
//       );
//     };

//     useEffect(() => {
//       if (taxableAmount) {
//         getTaxPercentage(propertyId, taxableAmount).then((taxP) => {
//           if (taxP) {
//             setTaxPercentage(taxP);
//           } else {
//             setTaxPercentage(0);
//           }
//         });
//       }
//     }, [invoiceCharges, propertyId]);

//     if (!taxCharges) {
//       return <Text>Sorry! Could not generate Invoice...</Text>;
//     }

//     return (
//       <View style={styles.container}>
//         {taxCharges.length === 1 ? (
//           <EditInvoiceCharge charge={taxCharges[0]} update={updateTaxes} />
//         ) : (
//           <EditInvoiceCharge
//             charge={{
//               id: "",
//               title: "Tax",
//               amount: 0,
//               isRefundable: false,
//               type: ChargeType.TAX,
//             }}
//             update={updateTaxes}
//           />
//         )}
//         <View style={styles.row}>
//           <BouncyCheckbox onPress={setShowTaxBreakdown} />
//           <Text style={styles.text}>Show Tax Breakdown</Text>
//         </View>
//         {showTaxBreakdown && (
//           <>
//             <View style={styles.column}>
//               <Text style={styles.subheading}>Taxable Charges</Text>
//               {taxableCharges &&
//                 taxableCharges.map((chg) => (
//                   <View style={styles.spaceBetween}>
//                     <Text style={styles.text}>{chg.title}</Text>
//                     <Text style={styles.text}>₹ {chg.amount}</Text>
//                   </View>
//                 ))}
//             </View>
//             <View style={styles.column}>
//               <View style={styles.spaceBetween}>
//                 <Text style={styles.bold}>Total Taxable Amount</Text>
//                 <Text style={styles.bold}>₹ {taxableAmount}</Text>
//               </View>
//               <View style={styles.spaceBetween}>
//                 <Text style={styles.text}>Tax Percentage</Text>
//                 <Text style={styles.text}>{taxPercentage} %</Text>
//               </View>
//             </View>
//             <View style={styles.spaceBetween}>
//               <Text style={styles.subheading}>Total Tax</Text>
//               <Text style={styles.subheading}>
//                 ₹
//                 {taxableAmount &&
//                   taxPercentage &&
//                   (taxableAmount * taxPercentage) / 100}
//               </Text>
//             </View>
//           </>
//         )}
//       </View>
//     );
//   }
// );

// const styles = StyleSheet.create({
//   container: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 15,
//   },
//   row: {
//     display: "flex",
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   text: {
//     fontSize: 16,
//   },
//   bold: {
//     fontSize: 16,
//     fontWeight: "bold",
//   },
//   column: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 5,
//   },
//   subheading: {
//     fontSize: 18,
//     fontWeight: "bold",
//     marginBottom: 5,
//   },
//   spaceBetween: {
//     display: "flex",
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
// });

// export default EditTax;
