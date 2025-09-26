import {
  _BookingData,
  _PaymentData,
  BookingApiRequestBody,
  BookingApiResponseBody,
  BookingControllerDbInterface,
  CustomerData,
  NewBookingData,
  PaymentData,
} from "@/types";
import { api } from "./api";

export class BookingController implements BookingControllerDbInterface {
  async getBookingsDb() {
    const data: BookingApiRequestBody["getBookingsDb"] = {};

    const res = await api.post<BookingApiResponseBody["getBookingsDb"]>(
      "/getBookingsDb",
      data as BookingApiRequestBody["getBookingsDb"]
    );
    return res.data;
  }

  async getOneBookingDb(bookingId: string) {
    const data: BookingApiRequestBody["getOneBookingDb"] = { bookingId };

    const res = await api.post<BookingApiResponseBody["getOneBookingDb"]>(
      "/getOneBookingDb",
      data
    );
    return res.data;
  }

  async createBookingDb(newBooking: NewBookingData) {
    if (!newBooking.checkinDate) {
      throw new Error("Invalid checkin date.");
    }
    if (!newBooking.checkoutDate) {
      throw new Error("Invalid checkout date.");
    }
    if (!newBooking.customerId && !newBooking.customer?.dob) {
      throw new Error("Invalid Customer Date of birth.");
    }

    // Convert date to datebjects
    const data: BookingApiRequestBody["createBookingDb"] = newBooking;

    const res = await api.post<BookingApiResponseBody["createBookingDb"]>(
      "/createBookingDb",
      data
    );

    return res.data;
  }

  async editBookingDb(bookingId: string, booking: Partial<_BookingData>) {
    const data: BookingApiRequestBody["editBookingDb"] = {
      id: bookingId,
      ...booking,
    };

    const res = await api.post<BookingApiResponseBody["editBookingDb"]>(
      "/editBookingDb",
      data
    );

    return res.data;
  }

  // async getInvoiceForBookingDb(bookingId: string) {
  //   const data: BookingApiRequestBody["getInvoiceForBookingDb"] = {
  //     bookingId,
  //   };

  //   const res = await api.post<
  //     BookingApiResponseBody["getInvoiceForBookingDb"]
  //   >("/getInvoiceForBookingDb", data);

  //   return res.data;
  // }

  async getPaymentsForBookingDb(bookingId: string) {
    const data: BookingApiRequestBody["getPaymentsDb"] = {
      bookingId,
    };

    const res = await api.post<BookingApiResponseBody["getPaymentsDb"]>(
      "/getPaymentsForBookingDb",
      data
    );

    return res.data;
  }

  async searchCustomers(query: string) {
    const data: BookingApiRequestBody["searchCustomers"] = {
      query,
    };

    const res = await api.post<BookingApiResponseBody["searchCustomers"]>(
      "/searchCustomers",
      data
    );
    return res.data;
  }

  async savePaymentPlan(bookingId: string, payments: _PaymentData[]) {
    const data: BookingApiRequestBody["savePaymentsDb"] = {
      bookingId,
      payments: payments,
    };

    const res = await api.post<BookingApiResponseBody["savePaymentsDb"]>(
      "/savePaymentPlan",
      data
    );
    return res.data;
  }

  // async saveInvoiceCharges(bookingId: string, charges: Charge[]) {
  //   const data: BookingApiRequestBody["saveInvoiceCharges"] = {
  //     bookingId,
  //     charges,
  //   };

  //   const res = await api.post<BookingApiResponseBody["saveInvoiceCharges"]>(
  //     "/saveInvoiceCharges",
  //     data
  //   );
  //   return res.data;
  // }
}
