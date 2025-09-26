import { useGlobalSearchParams } from "expo-router";
import { useProperties } from "../store/propertyStore";
import { BookingData, PropertyData } from "@/types";
import { useBookings } from "@/store/bookingStore";
import { useMemo } from "react";

export const useCurrentProperty = () => {
  const { properties } = useProperties();
  const { propertyId } = useGlobalSearchParams();
  if (typeof propertyId === "string") {
    return properties.find((p) => p.id === propertyId) ?? null;
  } else if (typeof propertyId === "object") {
    return properties.find((p) => p.id === propertyId[0]) ?? null;
  } else {
    return null;
  }
};

// AVOID INFINITE RENDERING BUG
// export const useCurrentBooking = (): {
//   booking: BookingData;
//   property: PropertyData | null;
// } | null => {
//   const { bookings } = useBookings();
//   const { bookingId } = useGlobalSearchParams();
//   const { getProperty } = useProperties();

//   if (typeof bookingId === "string") {
//     const res = bookings.find((p) => p.id === bookingId);
//     if (res) {
//       return {
//         booking: res,
//         property: getProperty(res.propertyId) || null,
//       };
//     }
//   } else if (typeof bookingId === "object") {
//     const res = bookings.find((p) => p.id === bookingId[1]) ?? null;
//     if (res) {
//       return {
//         booking: res,
//         property: getProperty(res.propertyId) || null,
//       };
//     }
//   }
//   return null;
// };


export const useCurrentBooking = (): {
  booking: BookingData | null;
  property: PropertyData | null;
} => {
  const { bookings } = useBookings();
  const { bookingId } = useGlobalSearchParams();
  const { getProperty } = useProperties();

  const id =
    typeof bookingId === "string"
      ? bookingId
      : Array.isArray(bookingId)
        ? bookingId[0]
        : undefined;

  const booking = useMemo(() => {
    return bookings.find((b) => b.id === id) ?? null;
  }, [bookings, id]);

  const property = useMemo(() => {
    return booking ? getProperty(booking.propertyId) ?? null : null;
  }, [booking, getProperty]);

  return { booking, property };
};
