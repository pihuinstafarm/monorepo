import type { BankDetail, Charge, DateObject, DatetimeObject } from "../properties/index.ts";

// export interface Booking {
//   id: string;
//   customer: Customer | null;
//   propertyId: string;
//   adultCount: number;
//   childrenCount: number;
//   infantCount: number;
//   bookingSource: string;
//   checkinDate: Date;
//   checkoutDate: Date;
// }

// export const genderOptions = ["Male", "Female"] as const;

// export interface Customer {
//   id: string;
//   firstName: string;
//   lastName: string;
//   dob: Date;
//   gender: string;
//   email: string;
//   mobileNumber: string;
// }

// export interface NewCustomer extends Omit<Customer, "dob"> {
//   dob: Date | null;
// }

// export interface NewBooking
//   extends Omit<Booking, "customer" | "checkinDate" | "checkoutDate"> {
//   existingCustomerId: string | null;
//   customer: NewCustomer;
//   checkinDate: Date | null;
//   checkoutDate: Date | null;
//   invoiceCharges: Charge[] | null;
//   payments: Payment[] | null;
// }

// export interface OnlinePaymentMode {
//   transactionType: "Online";
//   receiverBank?: BankDetail;
// }

// export interface CashPaymentMode {
//   transactionType: "Cash";
//   reciever?: {
//     ownerId: string;
//     name: string;
//   };
// }

// export type PaymentMode = OnlinePaymentMode | CashPaymentMode;

// export interface Payment {
//   id: string;
//   amount: number;
//   title: string;
//   isPaid: boolean;
//   isRefundable: boolean;
//   paymentDate: Date;
//   paymentMode: PaymentMode | null;
// }

// export function parseStringToPaymentMode(d: string) {
//   if (d === "Online") return "Online";
//   else if (d === "Cash") return "Cash";
//   return null;
// }

// export interface PaymentApi extends Omit<Payment, "paymentDate"> {
//   paymentDate: DatetimeObject;
// }

// export interface CustomerApi extends Omit<NewCustomer, "dob"> {
//   dob: DateObject;
// }

// export interface BookingApi
//   extends Omit<Booking, "checkinDate" | "checkoutDate" | "customer"> {
//   checkinDate: DatetimeObject;
//   checkoutDate: DatetimeObject;
//   customer: CustomerApi | null;
// }

// export interface NewBookingApi
//   extends Omit<
//     NewBooking,
//     "checkinDate" | "checkoutDate" | "payments" | "customer"
//   > {
//   checkinDate: DatetimeObject;
//   checkoutDate: DatetimeObject;
//   payments: PaymentApi[];
//   customer: CustomerApi;
// }

// export interface PaymentApi extends Omit<Payment, "paymentDate"> {
//   paymentDate: DatetimeObject;
// }

// export interface ChargeApi extends Omit<Charge, "type"> {
//   type: string;
// }
