// import {
//   properties,
//   customPricing,
//   propertyFees,
//   taxOptions,
//   blockedDates,
//   bankDetails,
//   bookings,
//   customers,
//   payments,
//   invoiceCharges,
//   propertiesToManagers,
// } from "./schema";

// export const propertyFields = {
//   id: properties.id,
//   title: properties.title,
//   propertyType: properties.propertyType,
//   guestLimit: properties.guestLimit,
//   weekdayPrice: properties.weekdayPrice,
//   weekendPrice: properties.weekendPrice,
//   mondayPrice: properties.mondayPrice,
//   tuesdayPrice: properties.tuesdayPrice,
//   wednesdayPrice: properties.wednesdayPrice,
//   thursdayPrice: properties.thursdayPrice,
//   fridayPrice: properties.fridayPrice,
//   saturdayPrice: properties.saturdayPrice,
//   sundayPrice: properties.sundayPrice,
//   daywisePrice: properties.daywisePrice,
//   createdAt: properties.createdAt,
//   updatedAt: properties.updatedAt,
// };

// export const customPricingFields = {
//   id: customPricing.id,
//   price: customPricing.price,
//   startDate: customPricing.startDate,
//   endDate: customPricing.endDate,
//   createdAt: customPricing.createdAt,
//   updatedAt: customPricing.updatedAt,
// };

// export const propertyFeeFields = {
//   id: propertyFees.id,
//   title: propertyFees.title,
//   price: propertyFees.price,
//   freeGuestLimit: propertyFees.freeGuestLimit,
//   isPerGuest: propertyFees.isPerGuest,
//   createdAt: propertyFees.createdAt,
//   updatedAt: propertyFees.updatedAt,
// };

// export const taxOptionFields = {
//   id: taxOptions.id,
//   minBookingAmount: taxOptions.minBookingAmount,
//   maxBookingAmount: taxOptions.maxBookingAmount,
//   tax: taxOptions.tax,
//   createdAt: taxOptions.createdAt,
//   updatedAt: taxOptions.updatedAt,
// };

// export const blockedDateFields = {
//   id: blockedDates.id,
//   blockedDate: blockedDates.blockedDate,
//   createdAt: blockedDates.createdAt,
//   updatedAt: blockedDates.updatedAt,
// };

// export const bankDetailFields = {
//   id: bankDetails.id,
//   bankName: bankDetails.bankName,
//   accountHolderName: bankDetails.accountHolderName,
//   accountNumber: bankDetails.accountNumber,
//   nickname: bankDetails.nickname,
//   ifsc: bankDetails.ifsc,
//   createdAt: bankDetails.createdAt,
//   updatedAt: bankDetails.updatedAt,
// };

// export const customerFields = {
//   id: customers.id,
//   firstName: customers.firstName,
//   lastName: customers.lastName,
//   mobileNumber: customers.mobileNumber,
//   dob: customers.dob,
//   gender: customers.gender,
//   email: customers.email,
// };

// export const bookingFields = {
//   id: bookings.id,
//   customer: customerFields,
//   propertyId: bookings.propertyId,
//   checkinDate: bookings.checkinDate,
//   checkoutDate: bookings.checkoutDate,
//   adultCount: bookings.adultCount,
//   childrenCount: bookings.childrenCount,
//   infantCount: bookings.infantCount,
//   bookingSource: bookings.bookingSource,
// };

// export const paymentFields = {
//   id: payments.id,
//   bookingId: payments.bookingId,
//   amount: payments.amount,
//   title: payments.title,
//   isPaid: payments.isPaid,
//   isRefundable: payments.isRefundable,
//   paymentDate: payments.paymentDate,
//   paymentMode: payments.paymentMode,
// };

// export const invoiceChargesFields = {
//   id: invoiceCharges.id,
//   title: invoiceCharges.title,
//   amount: invoiceCharges.amount,
//   isRefundable: invoiceCharges.isRefundable,
//   type: invoiceCharges.type,
// };

// export const propertiesToManagersFields = {
//   propertyID: propertiesToManagers.propertyId,
//   managerId: propertiesToManagers.managerId,
// };
