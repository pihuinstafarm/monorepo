import { create } from "zustand";
import { usePopup } from "./loadingPopupStore";
import { useEffect, useMemo } from "react";
import {
  _BookingData,
  _PaymentData,
  BookingData,
  Charge,
  ChargeType,
  CustomerData,
  NewBookingData,
  PaymentData,
} from "@/types";
import { sortByDate, sortById } from "@/constants/common";
import { handleError } from "@/api/api";
import { BookingController } from "@/api/bookings";
import { DateTime } from "luxon";
import { getAuth } from "firebase/auth";
import { randomUUID } from "@/lib/crypto";
import { useProperties } from "./propertyStore";
import { useDateInfo } from "./dateInfoStore";
import { useUser } from "./userStore";

interface BookingInStore extends BookingData {
  payments?: PaymentData[];
}

interface BookingStore {
  bookings: BookingInStore[];
  storeInitialized: boolean;
  actions: {
    loadData: (data: BookingInStore[]) => void;
    updateOneBooking: (user: BookingInStore) => void;
  };
}

const useBookingStore = create<BookingStore>((set) => ({
  bookings: [],
  storeInitialized: false,
  actions: {
    loadData: (data) =>
      set((state) => ({
        bookings: data.sort(sortById),
        storeInitialized: true,
      })),
    updateOneBooking: (booking) =>
      set((state) => ({
        bookings: [
          ...state.bookings.filter((b) => b.id !== booking.id),
          booking,
        ].sort(sortById),
      })),
  },
}));

export const useBookings = () => {
  const { user } = useUser();
  const bookings = useBookingStore((state) => state.bookings);
  const { getDateInfo } = useDateInfo();
  const storeInitialized = useBookingStore((state) => state.storeInitialized);
  const actions = useBookingStore((state) => state.actions);
  const popup = usePopup();
  // SIMPLE_AUTH_APP_BEGIN
  // Comment out console log to reduce noise before authentication
  // console.log("booking ki length dekhte ", bookings.length)
  // SIMPLE_AUTH_APP_END


  const now = useMemo(() => DateTime.now(), []);

  const arrivingShortlyBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const checkin = DateTime.fromISO(b.checkinDate);
        const daysUntilCheckin = checkin.diff(now, "days").days;
        return daysUntilCheckin >= 0 && daysUntilCheckin <= 2;
      }),
    [bookings, now]
  );

  const currentlyHostingBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const checkin = DateTime.fromISO(b.checkinDate);
        const checkout = DateTime.fromISO(b.checkoutDate);
        return now >= checkin && now <= checkout;
      }),
    [bookings, now]
  );

  const pastBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const checkout = DateTime.fromISO(b.checkoutDate);
        return checkout < now;
      }),
    [bookings, now]
  );


  const getBooking = (bookingId: string) => {
    return bookings.find((b) => b.id === bookingId);
  };

  const createBooking = async (
    newBooking: NewBookingData,
    showSuccessPopup?: boolean
  ): Promise<BookingData | false> => {
    try {
      const res = await new BookingController().createBookingDb(newBooking);
      actions.updateOneBooking(res);
      if (showSuccessPopup) {
        popup.setSuccess("Booking has been created.");
      }
      return res;
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      return false;
    }
  };

  const editBooking = async (
    bookingId: string,
    booking: Partial<_BookingData>
  ) => {
    try {
      const res = await new BookingController().editBookingDb(
        bookingId,
        booking
      );
      actions.updateOneBooking(res);
      popup.setSuccess("Booking updated.");
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      return false;
    }
  };

  const getBookingsWithinDates = (
    _startDate: string | null,
    _endDate: string | null,
    propertyId?: string
  ) => {
    try {
      console.log("booking length", bookings.length);
      const startDate = _startDate && DateTime.fromSQL(_startDate);
      const endDate = _endDate && DateTime.fromSQL(_endDate);
      return bookings
        .filter((b) => {
          if (propertyId && propertyId !== b.propertyId) {
            return false;
          }

          const checkinDate = DateTime.fromSQL(b.checkinDate).startOf("day");
          const checkoutDate = DateTime.fromSQL(b.checkoutDate).startOf("day");

          if (startDate && endDate) {
            // All bookings which have atleast 1 day in the given period
            // Checkout greater than startDate or checkin less than endDate
            return (
              checkoutDate.diff(startDate, "days").days >= 0 &&
              endDate.diff(checkinDate, "days").days >= 0
            );
          } else if (startDate) {
            // All bookings which start checkin atleast from startDate
            // checkinDate greater than startDate
            return checkinDate.diff(startDate, "days").days >= 0;
          } else if (endDate) {
            // All bookings which end cheeckout alteast before endDate
            // endDate greater than checkoutDate
            return endDate.diff(checkoutDate, "days").days >= 0;
          } else {
            return true;
          }
        })
        .map((b) => ({
          ...b,
          _date: DateTime.fromSQL(b.checkinDate).toJSDate(),
        }))
        .sort(sortByDate);
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      return [];
    }
  };

  const getCurrentBookings = (propertyId?: string) => {
    const currentBookings = getBookingsWithinDates(
      DateTime.now().toSQLDate(),
      DateTime.now().toSQLDate(),
      propertyId
    );
    return currentBookings;
  };

  // const getInvoiceForBooking = async (
  //   bookingId: string
  // ): Promise<Charge[] | null> => {
  //   const booking = getBooking(bookingId);
  //   if (!booking) {
  //     popup.setError("This booking does not exist.");
  //     return null;
  //   }

  //   try {
  //     if (!booking.invoiceCharges) {
  //       const res1 = await new BookingController().getInvoiceForBookingDb(
  //         bookingId
  //       );

  //       const res = res1.map((p) => ({
  //         ...p,
  //         type: parseCharge(p.type),
  //       }));
  //       actions.updateOneBooking({
  //         ...booking,
  //         invoiceCharges: res,
  //       });
  //       return res;
  //     } else {
  //       return booking.invoiceCharges;
  //     }
  //   } catch (err) {
  //     const msg = handleError(err);
  //     popup.setError(msg);
  //     return null;
  //   }
  // };

  const getPaymentsForBooking = async (
    bookingId: string
  ): Promise<PaymentData[] | null> => {
    const booking = getBooking(bookingId);
    if (!booking) {
      popup.setError("This booking does not exist.");
      return null;
    }

    try {
      if (booking.payments === undefined) {
        const res1 = await new BookingController().getPaymentsForBookingDb(
          bookingId
        );
        actions.updateOneBooking({
          ...booking,
          payments: res1,
        });

        return res1;
      } else {
        return booking.payments;
      }
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      actions.updateOneBooking({ ...booking, payments: [] });
      return null;
    }
  };
  // SIMPLE_AUTH_APP_END

  const createRentCharge = async (booking: {
    checkinDate: string;
    checkoutDate: string;
    propertyId: string;
  }): Promise<number | null> => {
    const startDate =
      booking.checkinDate && DateTime.fromSQL(booking.checkinDate);
    const endDate =
      booking.checkoutDate && DateTime.fromSQL(booking.checkoutDate);
    if (!startDate || !endDate || !startDate.isValid || !endDate.isValid) {
      popup.setError("Invalid date range selected.");
      return null;
    }
    const diff = endDate.diff(startDate, "days").days;
    if (!booking.propertyId) {
      popup.setError("No property selected.");
      return null;
    }
    const propertyId = booking.propertyId;
    const pricesPromises = Array.from({ length: diff }).map(
      async (_, index) =>
        getDateInfo(startDate.plus({ days: index }).toJSDate(), propertyId)
          .price
    );

    const prices = await Promise.all(pricesPromises);
    const amount = prices
      .filter((price) => price !== null)
      .reduce((ac, price) => {
        if (!price) return ac;
        return ac + price;
      }, 0);
    //  CHARGE: Rent
    return amount;
  };

  // const createInvoice = async (
  //   booking: Omit<BookingData, "customer">
  // ): Promise<Charge[] | null> => {
  //   const res: Charge[] = [];
  //   const rent = await createRentCharge({
  //     ...booking,
  //     checkinDate: booking.checkinDate,
  //     checkoutDate: booking.checkoutDate,
  //   });

  //   if (rent) {
  //     res.push(rent);
  //   }
  //   res.push(await computeTax(res, booking.propertyId));

  //   return res;
  // };

  // const computeTax = async (
  //   res: Charge[],
  //   propertyId: string
  // ): Promise<Charge> => {
  //   const taxableAmount = res.reduce(
  //     (acc, c) => acc + (isTaxable(c) ? c.amount : 0),
  //     0
  //   );
  //   const taxPercentage = get

  //   // CHARGE: Tax
  //   if (taxPercentage) {
  //     return {
  //       id: randomUUID(),
  //       title: `GST @ ${taxPercentage}%`,
  //       amount: (taxPercentage * taxableAmount) / 100,
  //       isRefundable: false,
  //       type: ChargeType.TAX,
  //     };
  //   }

  //   return {
  //     id: randomUUID(),
  //     title: "No Tax",
  //     amount: 0,
  //     isRefundable: false,
  //     type: ChargeType.TAX,
  //   };
  // };

  // const createPaymentPlan = async (
  //   booking: Pick<BookingData, "id" | "checkinDate">,
  //   charges: Charge[]
  // ): Promise<_PaymentData[] | null> => {
  //   if (!booking.checkinDate) {
  //     popup.setError("Invalid Checkin Date.");
  //     return null;
  //   }
  //   return [
  //     {
  //       id: randomUUID(),
  //       amount: charges.reduce((ac, c) => ac + c.amount, 0),
  //       paymentDate: booking.checkinDate,
  //       paymentMode: "Cash",
  //       referencePersonId: "",
  //       bookingId: booking.id,
  //       transactionType: "Credit",
  //       paymentType

  //     },
  //   ];
  // };

  const searchCustomers = async (query: string) => {
    try {
      const res = await new BookingController().searchCustomers(query);
      return res;
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      return false;
    }
  };

  const reset = async (hardReset?: boolean) => {
    if (!hardReset && bookings.length) {
      return;
    }
    actions.loadData([]);
    try {
      // if (getAuth().currentUser) {
      if (user) {
        const res = await new BookingController().getBookingsDb();
        // console.log("res from /getbookingsdb - ", res);
        actions.loadData(res);
      }
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
    }
  };

  const savePaymentPlan = async (
    bookingId: string,
    payments: _PaymentData[],
    showSuccessPopup?: boolean
  ): Promise<boolean> => {
    try {
      if (payments.length === 0) {
        throw new Error("Please enter atleast 1 payment.");
      }
      const res = await new BookingController().savePaymentPlan(
        bookingId,
        payments
      );
      const booking = getBooking(bookingId);
      if (booking) {
        actions.updateOneBooking({
          ...booking,
          payments: res,
        });
      }

      if (showSuccessPopup) {
        popup.setSuccess("Payment Plan updated.");
      }
      return true;
    } catch (err) {
      const msg = handleError(err);
      popup.setError(msg);
      return false;
    }
  };

  // const saveInvoiceCharges = async (
  //   bookingId: string,
  //   charges: Charge[],
  //   showSuccessPopup?: boolean
  // ): Promise<boolean> => {
  //   try {
  //     const booking = getBooking(bookingId);
  //     const res = await new BookingController().saveInvoiceCharges(
  //       bookingId,
  //       charges
  //     );
  //     if (booking) {
  //       actions.updateOneBooking({
  //         ...booking,
  //         invoiceCharges: res.map((r) => ({ ...r, type: parseCharge(r.type) })),
  //       });
  //     }
  //     if (showSuccessPopup) {
  //       popup.setSuccess("Invoice Updated.");
  //     }
  //     return true;
  //   } catch (err) {
  //     const msg = handleError(err);
  //     popup.setError(msg);
  //     return false;
  //   }
  // };

  // SIMPLE_AUTH_APP_BEGIN
  // Comment out automatic initialization - only initialize after authentication
  // useEffect(() => {
  //   if (!storeInitialized) {
  //     reset();
  //   }
  // }, []);
  // SIMPLE_AUTH_APP_END

  return {
    bookings,
    createBooking,
    getBookingsWithinDates,
    getCurrentBookings,
    getPaymentsForBooking,
    editBooking,
    // createInvoice,
    // createPaymentPlan,
    searchCustomers,
    reset,
    // getInvoiceForBooking,
    savePaymentPlan,
    // saveInvoiceCharges,
    createRentCharge,
    // computeTax,
    arrivingShortlyBookings, 
    currentlyHostingBookings, 
    pastBookings
  };
};
