import type { BookingData, NewBookingData } from "../index.ts";
import type { BookingApiResponseBody } from "./bookings.api.ts";

export interface BookingControllerDbInterface {
  getBookingsDb: () => Promise<BookingApiResponseBody["getBookingsDb"]>;
  getOneBookingDb: (
    id: string
  ) => Promise<BookingApiResponseBody["getOneBookingDb"]>;
  createBookingDb: (
    data: NewBookingData
  ) => Promise<BookingApiResponseBody["createBookingDb"]>;
  editBookingDb: (
    bookingId: string,
    booking: Partial<BookingData>
  ) => Promise<BookingApiResponseBody["editBookingDb"]>;
  searchCustomers: (
    query: string
  ) => Promise<BookingApiResponseBody["searchCustomers"]>;
}
