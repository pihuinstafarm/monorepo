// import { sql } from "drizzle-orm";
// import {
//   integer,
//   pgTable,
//   varchar,
//   uuid,
//   char,
//   timestamp,
//   boolean,
//   date,
//   index,
//   json,
//   real,
// } from "drizzle-orm/pg-core";
// import { CashPaymentMode, OnlinePaymentMode, PaymentMode } from "types";

// const timestamps = {
//   createdAt: timestamp({ mode: "date" }).notNull().defaultNow(),
//   updatedAt: timestamp({ mode: "date" }).notNull().defaultNow(),
//   serverSideUpdate: timestamp({ mode: "date" })
//     .notNull()
//     .defaultNow()
//     .$onUpdate(() => new Date()),
// };

// export const owners = pgTable("owners", {
//   id: uuid().primaryKey().notNull(),
//   firebaseUid: varchar({ length: 255 }).notNull().unique(),
//   firstName: varchar({ length: 255 }),
//   lastName: varchar({ length: 255 }),
//   mobileNumber: char({ length: 10 }),
//   whatsappNumber: char({ length: 10 }),
//   email: varchar({ length: 255 }),
//   ...timestamps,
// });

// export const properties = pgTable("properties", {
//   id: uuid().primaryKey().notNull(),
//   ownerId: uuid()
//     .notNull()
//     .references(() => owners.id),
//   title: varchar({ length: 255 }).notNull(),
//   weekdayPrice: integer(),
//   weekendPrice: integer(),
//   mondayPrice: integer(),
//   tuesdayPrice: integer(),
//   wednesdayPrice: integer(),
//   thursdayPrice: integer(),
//   fridayPrice: integer(),
//   saturdayPrice: integer(),
//   sundayPrice: integer(),
//   daywisePrice: boolean().default(false).notNull(),
//   guestLimit: integer(),
//   propertyType: varchar({ length: 255 }),
//   ...timestamps,
// });

// export const propertiesToManagers = pgTable("propertiesToManagers", {
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   managerId: uuid()
//     .notNull()
//     .references(() => owners.id),
//   accepted: boolean().notNull().default(false),
//   ...timestamps,
// });

// export const propertyFees = pgTable("propertyFees", {
//   id: uuid().primaryKey().notNull(),
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   title: varchar({ length: 255 }).notNull(),
//   price: integer().notNull(),
//   freeGuestLimit: integer().default(8).notNull(),
//   isPerGuest: boolean().default(false).notNull(),
//   ...timestamps,
// });

// export const customers = pgTable(
//   "customers",
//   {
//     id: uuid().primaryKey().notNull(),
//     firstName: varchar({ length: 255 }).notNull(),
//     lastName: varchar({ length: 255 }).notNull(),
//     mobileNumber: char({ length: 255 }).notNull(),
//     dob: date({ mode: "date" }).notNull(),
//     gender: varchar({ length: 255 }).notNull(),
//     email: varchar({ length: 255 }).notNull(),
//     ...timestamps,
//   }
//   // (table) => [
//   //   index("search_index").using(
//   //     "gin",
//   //     sql`(
//   //     setweight(to_tsvector('english', ${table.firstName}), 'A') ||
//   //     setweight(to_tsvector('english', ${table.lastName}), 'B') ||
//   //     setweight(to_tsvector('english', ${table.email}), 'C')
//   //   )`
//   //   ),
//   // ]
// );

// export const bankDetails = pgTable("bankDetails", {
//   id: uuid().primaryKey().notNull(),
//   ownerId: uuid()
//     .notNull()
//     .references(() => owners.id),
//   bankName: varchar({ length: 255 }).notNull(),
//   accountHolderName: varchar({ length: 255 }).notNull(),
//   accountNumber: varchar({ length: 255 }).notNull(),
//   nickname: varchar({ length: 255 }).notNull(),
//   ifsc: varchar({ length: 255 }).notNull(),
//   ...timestamps,
// });

// export const bookings = pgTable("bookings", {
//   id: uuid().primaryKey().notNull(),
//   customerId: uuid()
//     .notNull()
//     .references(() => customers.id),
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   checkinDate: date({ mode: "date" }).notNull(),
//   checkoutDate: date({ mode: "date" }).notNull(),
//   adultCount: integer().notNull(),
//   childrenCount: integer().notNull(),
//   infantCount: integer().notNull(),
//   bookingSource: varchar({ length: 255 }).notNull(),
//   ...timestamps,
// });

// export const customPricing = pgTable("customPricing", {
//   id: uuid().primaryKey().notNull(),
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   price: integer().notNull(),
//   startDate: date({ mode: "date" }).notNull(),
//   endDate: date({ mode: "date" }).notNull(),
//   ...timestamps,
// });

// export const taxOptions = pgTable("taxOptions", {
//   id: uuid().primaryKey().notNull(),
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   tax: real().notNull(),
//   minBookingAmount: integer().notNull(),
//   maxBookingAmount: integer().notNull(),
//   ...timestamps,
// });

// export const blockedDates = pgTable("blockedDates", {
//   id: uuid().primaryKey().notNull(),
//   propertyId: uuid()
//     .notNull()
//     .references(() => properties.id),
//   blockedDate: date({ mode: "date" }).notNull(),
//   ...timestamps,
// });

// export const payments = pgTable("payments", {
//   id: uuid().primaryKey().notNull(),
//   bookingId: uuid()
//     .notNull()
//     .references(() => bookings.id),
//   amount: real().notNull(),
//   title: varchar({ length: 255 }).notNull(),
//   isPaid: boolean().notNull(),
//   isRefundable: boolean().notNull(),
//   paymentDate: date({ mode: "date" }).notNull(),
//   paymentMode: json().$type<PaymentMode>(),
//   ...timestamps,
// });

// export const invoiceCharges = pgTable("invoiceCharges", {
//   id: uuid().primaryKey().notNull(),
//   bookingId: uuid()
//     .notNull()
//     .references(() => bookings.id),
//   title: varchar({ length: 255 }).notNull(),
//   amount: real().notNull(),
//   isRefundable: boolean().notNull(),
//   type: varchar({ length: 255 }).notNull(),
//   ...timestamps,
// });
