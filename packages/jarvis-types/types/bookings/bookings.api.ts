import type {
  _BookingData,
  _PaymentData,
  BookingData,
  CustomerData,
  NewBookingData,
  PaymentData,
} from "../index.ts";

export interface BookingApiRequestBody {
  getBookingsDb: {};
  editBookingDb: { id: string } & Partial<_BookingData>;
  getOneBookingDb: {
    bookingId: string;
  };
  createBookingDb: NewBookingData;
  searchCustomers: {
    query: string;
  };
  getPaymentsDb: { bookingId: string };
  savePaymentsDb: { bookingId: string; payments: _PaymentData[] };
}

export interface BookingApiResponseBody {
  getBookingsDb: BookingData[];
  getOneBookingDb: BookingData;
  createBookingDb: BookingData;
  editBookingDb: BookingData;
  searchCustomers: CustomerData[];
  getPaymentsDb: PaymentData[];
  savePaymentsDb: PaymentData[];
}
