"use server";

import { isAdmin } from "@/utils/admin-only";
import {
  parseBookingFormData,
  parseCancellationFormData,
  parsePaymentFormData,
} from "@/utils/server-utils";
import { ServerActionResult } from "@/utils/types";
import BookingService from "@repo/services/booking-service";
import { revalidatePath } from "next/cache";


export const createBooking = async (formData: FormData) => {
  try {
    const admin = await isAdmin();
    const adminId = admin.id;

    // const fields = parseBookingFormData(formData);

    const {
      propertyId,
      customerId,
      bookingType,
      bookingSource,
      adultCount,
      childrenCount,
      infantCount,
      checkinDate,
      checkoutDate,
      bookingRemarks,
      specialRequests,
      rentalCharge,
      extraGuestCharge,
      ownerDiscount,
      multipleNightsDiscount,
      couponDiscount,
      totalDiscount,
      gstAmount,
      gstPercentage,
      otaCommission,
      paymentGatewayCharge,
      netOwnerRevenue,
    } = parseBookingFormData(formData);
    const payments = parsePaymentFormData(formData);

    await BookingService.adminCreateBooking(
      {
        // id: bookingId,
          propertyId,
          customerId,
          bookingType,
          bookingSource: bookingSource ?? undefined,
          adultCount,
          childrenCount,
          infantCount,
          checkinDate: new Date(checkinDate),
          checkoutDate: new Date(checkoutDate),
          bookingRemarks: bookingRemarks ?? undefined,
          specialRequests: specialRequests ?? undefined,
          rentalCharge,
          extraGuestCharge,
          ownerDiscount,
          multipleNightsDiscount,
          couponDiscount,
          totalDiscount,
          gstAmount,
          gstPercentage,
          otaCommission,
          paymentGatewayCharge,
          netOwnerRevenue,
        payments: payments
        .map((p) => ({
          transactionType: p.transactionType,
          amount: p.amount,
          paymentDate: p.paymentDate,
          referencePersonId: p.referencePersonId ,
          paymentType: p.paymentType,
          paymentMode: p.paymentMode,
          bankName: p.bankName ,
          bankAccountNumber: p.bankAccountNumber ,
          bankAccountHolderName: p.bankAccountHolderName ,
          bankIfsc: p.bankIfsc ,
          bankNickname: p.bankNickname ,
        })),
      },
      adminId
    );

    revalidatePath("/admin");
    return { success: "Booking created." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Server Error." };
  }
};

// export const createBooking = async (
//   formData: FormData,
// ): Promise<ServerActionResult> => {
//   try {
//     const admin = await isAdmin();
//     if (!admin) {
//       throw new Error("Unauthorized");
//     }

//     const adminId = admin.id;

//     const {
//       propertyId,
//       customerId,
//       bookingType,
//       bookingSource,
//       adultCount,
//       childrenCount,
//       infantCount,
//       checkinDate,
//       checkoutDate,
//       bookingRemarks,
//       specialRequests,
//       rentalCharge,
//       extraGuestCharge,
//       ownerDiscount,
//       multipleNightsDiscount,
//       couponDiscount,
//       totalDiscount,
//       gstAmount,
//       gstPercentage,
//       otaCommission,
//       paymentGatewayCharge,
//       netOwnerRevenue,
//     } = parseBookingFormData(formData);

//     const paymentData = parsePaymentFormData(formData);
//     const bookingId = v4();

//     // Determine isPaid status based on payment data
//     const isPaid = paymentData.length > 0 &&
//       paymentData.reduce((sum, p) => sum + p.amount, 0) > 0;

//     return await db
//       .transaction(async (tx) => {
//         await tx.insert(bookings).values({
//           id: bookingId,
//           propertyId,
//           customerId,
//           bookingType,
//           bookingSource,
//           adultCount,
//           childrenCount,
//           infantCount,
//           checkinDate,
//           checkoutDate,
//           bookingRemarks,
//           specialRequests,
//           rentalCharge,
//           extraGuestCharge,
//           ownerDiscount,
//           multipleNightsDiscount,
//           couponDiscount,
//           totalDiscount,
//           gstAmount,
//           gstPercentage,
//           otaCommission,
//           paymentGatewayCharge,
//           netOwnerRevenue,
//           isPaid,
//           status: "pending",
//           adminCreatedBy: adminId,
//           adminUpdatedBy: adminId,
//           createdAt: new Date().toISOString(),
//           updatedAt: new Date().toISOString(),
//         });

//         if (paymentData.length > 0) {
//           await tx.insert(payments).values(
//             paymentData.map((p) => ({
//               bookingId,
//               transactionType: p.transactionType,
//               amount: p.amount,
//               paymentDate: p.paymentDate,
//               referencePersonId: p.referencePersonId,
//               paymentType: p.paymentType,
//               paymentMode: p.paymentMode,
//               bankName: p.bankName,
//               bankAccountNumber: p.bankAccountNumber,
//               bankAccountHolderName: p.bankAccountHolderName,
//               bankIfsc: p.bankIfsc,
//               bankNickname: p.bankNickname,
//               adminCreatedBy: adminId,
//               adminUpdatedBy: adminId,
//               createdAt: new Date().toISOString(),
//               updatedAt: new Date().toISOString(),
//             }))
//           );
//         }
//       })
//       .then(() => {
//         revalidatePath("/admin");
//         return { success: "Booking created." };
//       })
//       .catch((err) => {
//         console.log("DB Error: ", err);
//         throw new Error("Database error.");
//       });
//   } catch (err) {
//     if (err instanceof Error) {
//       return { error: err.message };
//     } else {
//       return { error: "Server Error." };
//     }
//   }
// };

export const getPropertyAvailability = async (propertyId: string) => {
  try {
    const result = await BookingService.getBookedDatesForProperty(propertyId);
    return { success: result };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to fetch availability" };
  }
};

export const updateBooking = async (
  bookingId: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const adminId = admin.id;

    if (!bookingId) {
      return { error: "Invalid booking id" };
    }

    const bookingFields = parseBookingFormData(formData);
    const paymentData = parsePaymentFormData(formData);

    await BookingService.adminUpdateBooking(
      bookingId,
      {
        ...bookingFields,
        bookingSource: bookingFields.bookingSource ?? undefined,
      },
      paymentData.map((p) => ({
        transactionType: p.transactionType,
        amount: p.amount,
        paymentDate: p.paymentDate,
        referencePersonId: p.referencePersonId as any,
        paymentType: p.paymentType,
        paymentMode: p.paymentMode,
        bankName: p.bankName as any,
        bankAccountNumber: p.bankAccountNumber as any,
        bankAccountHolderName: p.bankAccountHolderName as any,
        bankIfsc: p.bankIfsc as any,
        bankNickname: p.bankNickname as any,
      })),
      adminId
    );

    revalidatePath("/admin");
    return { success: "Booking updated" };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }

    // return await db.transaction(async (tx) => {
    //   // First delete existing payments for this booking
    //   await db.deleteAsAdmin(
    //     adminId,
    //     payments,
    //     eq(payments.bookingId, bookingId)
    //   );

    //   // Then insert new payment data if any
    //   if (paymentData.length > 0) {
    //     await db.insertAsAdmin(
    //       adminId,
    //       payments,
    //       paymentData.map((p) => ({
    //         bookingId,
    //         transactionType: p.transactionType,
    //         amount: p.amount,
    //         paymentDate: p.paymentDate,
    //         referencePersonId: p.referencePersonId,
    //         paymentType: p.paymentType,
    //         paymentMode: p.paymentMode,
    //         bankName: p.bankName,
    //         bankAccountNumber: p.bankAccountNumber,
    //         bankAccountHolderName: p.bankAccountHolderName,
    //         bankIfsc: p.bankIfsc,
    //         bankNickname: p.bankNickname,
    //       }))
    //     );
    //   }

    //   revalidatePath("/admin");
    //   return { success: "Booking updated" };
    // });
//   } catch (err) {
//     if (err instanceof Error) {
//       return { error: err.message };
//     } else {
//       return { error: "Server Error." };
//     }
//   }
};

export const cancelBooking = async (
  bookingId: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const adminId = admin.id;

    const { refundAmount, refundStatus, cancellationType, referencePersonId } =
      parseCancellationFormData(formData);

      const result = await BookingService.cancelAdminBooking(
      bookingId,
      {
        refundAmount,
        refundStatus,
        cancellationType,
        referencePersonId,
      },
      adminId
    );

    revalidatePath("/admin");
    return result;
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }

  //   const updateResult = await db.updateAsAdmin(
  //     adminId,
  //     cancellations,
  //     {
  //       refundAmount,
  //       refundStatus,
  //       cancellationType,
  //       referencePersonId,
  //     },
  //     eq(cancellations.bookingId, bookingId)
  //   );

  //   if (updateResult.length > 0) {
  //     revalidatePath("/admin");
  //     return { success: "Cancellation data updated" };
  //   }

  //   await db.insertAsAdmin(adminId, cancellations, {
  //     refundAmount,
  //     refundStatus,
  //     cancellationType,
  //     bookingId,
  //   });

  //   revalidatePath("/admin");
  //   return { success: "Booking Cancelled" };
  // } catch (err) {
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
  };

export const getAdminBookingsList = async (params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) => {
    try {
      const admin = await isAdmin();
      if (!admin) {
        return { error: "Unauthorized access" };
      }

      const bookings = await BookingService.getAdminBookingsList(params);
      return { success: bookings };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Failed to fetch bookings" };
    }
  };

  // Add this action to your bookingActions.ts
export const getAdminArchivedBookingsList = async (params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) => {
    try {
      const admin = await isAdmin();
      if (!admin) {
        return { error: "Unauthorized access" };
      }

      const bookings = await BookingService.getAdminArchivedBookingsList(params);
      return { success: bookings };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Failed to fetch archived bookings" };
    }
  };

  export const getAdminCancelledBookingsList = async (params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) => {
    try {
      const admin = await isAdmin();
      if (!admin) {
        return { error: "Unauthorized access" };
      }

      const bookings = await BookingService.getAdminCancelledBookingsList(params);
      return { success: bookings };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Failed to fetch cancelled bookings" };
    }
  };

export const updateRefundStatus = async (
  bookingId: string,
  newStatus: string,
): Promise<{ success?: string; error?: string }> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const adminId = admin.id;

    if (!bookingId) {
      return { error: "Invalid booking id" };
    }

    if (!["Pending", "Completed"].includes(newStatus)) {
      return { error: "Invalid refund status" };
    }

    const result = await BookingService.updateRefundStatus(
      bookingId,
      newStatus as "Pending" | "Completed",
      adminId
    );

    revalidatePath("/admin/cancellations");
    return result;
  } catch (err) {
    console.error("Update refund status error:", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }

  //   // First check if a cancellation record exists for this booking
  //   const existingCancellation = await db
  //     .select()
  //     .from(cancellations)
  //     .where(eq(cancellations.bookingId, bookingId))
  //     .limit(1);

  //   if (existingCancellation.length === 0) {
  //     return { error: "No cancellation found for this booking" };
  //   }

  //   await db.updateAsAdmin(
  //     adminId,
  //     cancellations,
  //     { refundStatus: newStatus as any },
  //     eq(cancellations.bookingId, bookingId)
  //   );

  //   revalidatePath("/admin/cancellations");
  //   return { success: "Refund status updated successfully" };
  // } catch (err) {
  //   console.error("Update refund status error:", err);
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
};


export const getBookingById = async (bookingId: string) => {
  try {
    await isAdmin(); // Ensure admin access
    
    const bookingData = await BookingService.getBookingWithDetails(bookingId);
    const paymentData = await BookingService.getPaymentsByBookingId(bookingId);
    
    if (!bookingData) {
      throw new Error("Booking not found");
    }
    
    return {
      success: true,
      data: {
        booking: bookingData,
        payments: paymentData
      }
    };
  } catch (error) {
    console.log("Error getting booking:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
};