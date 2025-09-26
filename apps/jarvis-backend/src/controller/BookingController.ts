// BUILD ERROR
import { db } from "../db/index.ts";
import {
  _paymentFields,
  bookingFields,
  customerFields,
  paymentFields,
} from "../db/fields.ts";
import {
  bookings,
  cancellations,
  caretakersOnProperties,
  customers,
  managersOnProperties,
  ownersOnProperties,
  payments,
  properties,
  users,
} from "../db/schema.ts";
import { and, desc, eq, gte, like, lte, or, sql } from "../db/drizzle-orm.ts";
import type {
  _BookingData,
  _PaymentData,
  BookingControllerDbInterface,
  BookingData,
  CustomerData,
  NewBookingData,
  PaymentData,
  ServerSideController,
  UserRole,
} from "../../types.ts";
import {
  genderOptions, transactionTypeOptions, paymentTypeOptions,
  paymentModeOptions
} from "../../types.ts";

import { BookingService } from "@repo/services/booking-service";

import { PropertyController } from "./PropertyController.ts";
import { CustomerController } from "./CustomerController.ts";
import { DateTime } from "luxon";
import { PropertyService } from "@repo/services/property-service";
export class BookingController
  implements BookingControllerDbInterface, ServerSideController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  async getBookingsDb(role: UserRole | null = null) {
    let res = BookingService.getBookingsByRole(role, this.userId);
    return res;
  }


  async getOneBookingDb(bookingId: string): Promise<BookingData> {
    let res = BookingService.getOneBooking(bookingId, this.userId);
    return res;
  }

  async createBookingDb(data: NewBookingData) {
    let customerId: string = "";

    // Find / Create Customer
    const customerSearch =
      data.customerId &&
      (await db
        .select(customerFields)
        .from(customers)
        .where(eq(customers.id, data.customerId)));

    if (customerSearch && customerSearch.length > 0) {
      customerId = customerSearch[0]!.id;
    } else {
      if (!data.customer) {
        throw new Error("Customer Details missing.");
      }

      //　Check first name
      if (!data.customer.firstName?.length) {
        throw new Error("Invalid Customer name.");
      }
      // Check gender
      if (!genderOptions.find((g) => g === data.customer?.gender)) {
        throw new Error("Invalid Customer gender.");
      }
      // Check email
      if (!data.customer.email) {
        throw new Error("Invalid Customer email.");
      }
      // Check Mobile number
      if (
        !data.customer.mobileNumber ||
        data.customer.mobileNumber.length !== 10
      ) {
        throw new Error("Invalid Customer mobile number.");
      }
      // Check Dob
      if (!data.customer.dob || !DateTime.fromSQL(data.customer.dob).isValid) {
        throw new Error("Invalid date of birth.");
      }
      const newCustomer = await new CustomerController(
        this.userId
      ).createCustomerDb({
        firstName: data.customer.firstName,
        lastName: data.customer.lastName,
        dob: data.customer.dob,
        gender: data.customer.gender,
        email: data.customer.email,
        mobileNumber: data.customer.mobileNumber,
      });
      customerId = newCustomer!.id;
    }

    // Check if this is an owner block booking and should bypass availability check
    const isOwnerBlockBooking = data.bookingSource === "Owner Block";
  
    const { booking, calc } = await BookingService.createBooking(
      {
        propertyId: data.propertyId,
        customerId,
        bookingType: data.bookingType,
        bookingSource: data.bookingSource!,
        // couponCode: data.couponCode,
        adultCount: data.adultCount,
        childrenCount: data.childrenCount,
        infantCount: data.infantCount,
        // checkinDate: DateTime.fromSQL(data.checkinDate).toJSDate(),
        // checkoutDate: DateTime.fromSQL(data.checkoutDate).toJSDate(),
        checkinDate: data.checkinDate,
        checkoutDate: data.checkoutDate,
        bookingRemarks: data.bookingRemarks!,
        specialRequests: data.specialRequests!,
      },
      { uid: this.userId },
      { bypassAvailabilityCheck: isOwnerBlockBooking }
    );

    await this.savePaymentsDb(booking!.id, data.payments).catch((err) => {
      console.log("Payments could not be saved", err);
    });

    const res = await BookingService.getOneBooking(booking!.id, this.userId);
    return res;
  }

  async editBookingDb(
    bookingId: string,
    booking: Partial<_BookingData>
  ): Promise<BookingData> {
    let res = BookingService.editBooking(bookingId, booking, this.userId);
    return res;
  }

  // below are jarvis only
  async getPaymentsDb(bookingId: string): Promise<PaymentData[]> {
    const booking = await this.getOneBookingDb(bookingId);
    const hasAccess = await PropertyService.hasPropertyAccess(booking.propertyId, this.userId);
    if (!hasAccess) {
      throw new Error("You do not have access to this property.");
    }
    const res = await db
      .select(paymentFields)
      .from(payments)
      .leftJoin(users, eq(payments.referencePersonId, users.id))
      .where(eq(payments.bookingId, bookingId));

    return res;
  }
  async searchCustomers(query: string): Promise<CustomerData[]> {
    if (typeof query !== "string") {
      throw new Error("Query must be a string.");
    }
    if (query.length === 0) {
      return [];
    }
    const matchQuery = sql`(
      setweight(to_tsvector('english', ${customers.firstName}), 'A') ||
      setweight(to_tsvector('english', ${customers.lastName}), 'B') ||
      setweight(to_tsvector('english', ${customers.email}), 'C')
      ), to_tsquery('english', ${query})`;

    const res = await db
      .select({ ...customerFields, rank: sql`ts_rank(${matchQuery})` })
      .from(customers)
      .where(
        or(
          eq(customers.mobileNumber, query),
          sql`(
            setweight(to_tsvector('english', ${customers.firstName}), 'A') ||
            setweight(to_tsvector('english', ${customers.lastName}), 'B') || 
            setweight(to_tsvector('english', ${customers.email}), 'C')
          ) @@ to_tsquery('english', ${query})`
        )
      )
      .limit(5)
      .orderBy((t) => desc(t.rank));

    return res;
  }
  // bas create bookings ke time ise call krte hai toh payemntdata object empty bta rha hai 
  async savePaymentsDb(
    bookingId: string,
    pmts: Omit<_PaymentData, "bookingId">[]
  ) {
    const hasAccess = await BookingService.hasAccess(bookingId, this.userId);
    if (!hasAccess) {
      throw new Error("You do not have access to this property.");
    }

    const paymentsData = pmts.map((payment) => {
      const transactionType = transactionTypeOptions.find(
        (x) => x === payment.transactionType
      );
      const paymentType = paymentTypeOptions.find(
        (x) => x === payment.paymentType
      );
      const paymentMode = paymentModeOptions.find(
        (x) => x === payment.paymentMode
      );
      const paymentDate = DateTime.fromSQL(payment.paymentDate);
      if (payment.amount <= 0) throw new Error("Invalid Payment Amount.");
      if (!paymentDate.isValid) throw new Error("Invalid Payment date.");
      // if (!payment.referencePersonId)
      //   throw new Error("No reference person selected.");
      if (!transactionType) throw new Error("Select transaction type.");
      if (!paymentMode) throw new Error("Select payment mode.");
      if (!paymentType) throw new Error("Select payment type.");

      return {
        transactionType,
        paymentDate: payment.paymentDate,
        bookingId,
        amount: payment.amount,
        referencePersonId: payment.referencePersonId,
        paymentType,
        paymentMode,
        bankName: payment.bankName,
        bankAccountHolderName: payment.bankAccountHolderName,
        bankAccountNumber: payment.bankAccountNumber,
        bankIfsc: payment.bankIfsc,
        // paymentNickname: payment.bankNickname,
        createdBy: this.userId,
        updatedBy: this.userId,
        adminCreatedBy: null,
        adminUpdatedBy: null,
      };
    });

    const res = await db.transaction(async (tx) => {
      await tx.delete(payments).where(eq(payments.bookingId, bookingId));
      console.log(paymentsData);
      console.log(paymentsData[0])
      // Only insert if there are payments to insert
      if (paymentsData.length > 0) {
        return await tx.insert(payments).values(paymentsData);
      }
      return []; // Return empty array if no payments to insert
    });

    return await this.getPaymentsDb(bookingId);
  }
}
