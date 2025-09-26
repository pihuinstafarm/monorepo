import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import {
  generateLegacyUserJWT,
  requireLegacyUserAuth,
  type LegacyUser,
} from "../middleware/user-legacy-auth.js";

const isRegisteredSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const getOtpSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const registerSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().min(6, "OTP must be 6 digits"),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
});

const validateAuthSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  otp: z.string().min(6, "OTP must be 6 digits"),
});

const updateProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email format").optional(),
  whatsappNumber: z.string().optional(),
  alternateContact: z.string().optional(),
  addressDetails: z.record(z.any()).optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
});

const addToFavoritesSchema = z.object({
  id: z.string().uuid("Invalid property ID"),
  propertyName: z.string().optional(),
});

const removeFromFavoritesSchema = z.object({
  id: z.string().uuid("Invalid property ID"),
});

// const paginationSchema = z.object({
//   LastDocument: z.any().nullish(),
//   fetchAgain: z.boolean().default(false),
//   moveTo: z.any().optional(),
//   orderBy: z.string().default("createdAt"),
//   pageNumber: z.number().min(1).default(1),
//   perPage: z.number().min(1).max(1000).default(1000),
//   searchBy: z.string().nullish(),
//   searchKey: z.string().nullish(),
//   totalPages: z.number().min(0).default(0),
//   sortorder: z.enum(["asc", "desc"]).default("desc"),
// });

const userIdParamSchema = z.object({ id: z.string().uuid() });

const msg91Key = process.env.MSG91_KEY || "unkown";
const msg91OTPTemp = process.env.MSG91_OTP_TEMPLATE || "unknown";

async function sendOTP(phoneNumber: string): Promise<any> {
  const response = await fetch(
    `https://control.msg91.com/api/v5/otp?template_id=${msg91OTPTemp}&otp_length=6&mobile=${phoneNumber}&authkey=${msg91Key}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/JSON",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to send OTP");
  }

  return await response.json();
}

async function validateOTP(otp: string, phoneNumber: string): Promise<any> {
  const response = await fetch(
    `https://control.msg91.com/api/v5/otp/verify?otp=${otp}&mobile=${phoneNumber}`,
    {
      method: "GET",
      headers: {
        authkey: msg91Key,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to validate OTP");
  }

  return await response.json();
}

const routes = new Hono();

const userRoutes = routes
  .post("/is_registerd", zValidator("json", isRegisteredSchema), async (c) => {
    try {
      const { phone } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const [customer] = await db
        .select({ id: s.customers.id })
        .from(s.customers)
        .where(eq(s.customers.mobileNumber, formattedPhone))
        .limit(1);

      return c.json({
        success: true,
        is_registered: !!customer,
        data: customer ? { id: customer.id } : null,
      });
    } catch (error: any) {
      console.error("Error checking registration:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  })
  .post("/get_otp", zValidator("json", getOtpSchema), async (c) => {
    try {
      const { phone } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const responseData = await sendOTP(formattedPhone);

      if (responseData.type === "success") {
        return c.json({
          success: true,
          message: "OTP sent to registered Phone Number...",
          responseData: responseData,
        });
      } else {
        return c.json({
          success: false,
          message: responseData.message || "Failed to send OTP",
          responseData: responseData,
        });
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to send OTP",
        },
        500
      );
    }
  })

  .post("/register", zValidator("json", registerSchema), async (c) => {
    try {
      const { phone, otp, name, email } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const responseData = await validateOTP(otp, formattedPhone);

      if (responseData.type !== "success") {
        return c.json({
          success: false,
          message: responseData.message || "Invalid OTP",
        });
      }

      // Check if customer already exists
      const [existingCustomer] = await db
        .select({ id: s.customers.id })
        .from(s.customers)
        .where(eq(s.customers.mobileNumber, formattedPhone))
        .limit(1);

      if (existingCustomer) {
        return c.json({
          success: false,
          message: "Customer already registered with this phone number",
        });
      }

      // Parse name into first and last name
      const nameArray = name.split(" ");
      const firstName = nameArray[0] || name || "Unknown";
      const lastName = nameArray.slice(1).join(" ") || null;

      // Create customer
      const [newCustomer] = await db
        .insert(s.customers)
        .values({
          firstName: firstName || "Unknown",
          lastName: lastName || "",
          gender: "Other",
          mobileNumber: formattedPhone,
          email: email || "",
        })
        .returning({ id: s.customers.id });

      if (!newCustomer) {
        return c.json({
          success: false,
          message: "Failed to create customer",
        });
      }

      const legacyUser: LegacyUser = {
        uid: newCustomer.id,
        PhoneNumber: formattedPhone,
        firstName: firstName || "Unknown",
        lastName: lastName || undefined,
        email: email || undefined,
      };

      return c.json({
        success: true,
        documentId: newCustomer.id,
        accessToken: await generateLegacyUserJWT(legacyUser),
        message: "Customer registered successfully",
      });
    } catch (error: any) {
      console.error("Error registering user:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to register user",
        },
        500
      );
    }
  })

  .post("/validate_auth", zValidator("json", validateAuthSchema), async (c) => {
    try {
      const { phone, otp } = c.req.valid("json");
      const formattedPhone = phone.startsWith("+91")
        ? phone
        : `+91${phone.slice(-10)}`;

      const responseData = await validateOTP(otp, formattedPhone);

      if (responseData.type !== "success") {
        return c.json({
          success: false,
          message: responseData.message || "Invalid OTP",
        });
      }

      // Find customer
      const [customer] = await db
        .select({
          id: s.customers.id,
          firstName: s.customers.firstName,
          lastName: s.customers.lastName,
          email: s.customers.email,
          mobileNumber: s.customers.mobileNumber,
        })
        .from(s.customers)
        .where(eq(s.customers.mobileNumber, formattedPhone))
        .limit(1);

      if (!customer) {
        return c.json({
          success: false,
          message: "Customer not found. Please register first.",
        });
      }

      // Generate JWT token
      const legacyUser: LegacyUser = {
        uid: customer.id,
        PhoneNumber: customer.mobileNumber,
        firstName: customer.firstName || undefined,
        lastName: customer.lastName || undefined,
        email: customer.email || undefined,
      };

      const authToken = await generateLegacyUserJWT(legacyUser);

      return c.json({
        success: true,
        documentId: customer.id,
        accessToken: authToken,
      });
    } catch (error: any) {
      console.error("Error validating auth:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Authentication failed",
        },
        500
      );
    }
  })

  .post("/logout_auth", requireLegacyUserAuth, async (c) => {
    try {
      const legacyUser = c.get("legacyUser");

      // Update logout time if needed
      await db
        .update(s.users)
        .set({ updatedAt: new Date().toISOString() })
        .where(eq(s.users.id, legacyUser.uid));

      return c.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error: any) {
      console.error("Error logging out:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Logout failed",
        },
        500
      );
    }
  })
  .get(
    "/profile/:id",
    requireLegacyUserAuth,
    zValidator("param", userIdParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const legacyUser = c.get("legacyUser");

        // Ensure user can only access their own profile
        if (legacyUser.uid !== id) {
          return c.json(
            {
              success: false,
              message: "Unauthorized access",
            },
            403
          );
        }

        // Get customer data
        const [customer] = await db
          .select()
          .from(s.customers)
          .where(eq(s.customers.id, id))
          .limit(1);

        if (!customer) {
          return c.json(
            {
              success: false,
              message: "Customer not found",
            },
            404
          );
        }

        // Get customer's bookings
        const bookings = await db
          .select({
            id: s.bookings.id,
            propertyId: s.bookings.propertyId,
            customerId: s.bookings.customerId,
            checkinDate: s.bookings.checkinDate,
            checkoutDate: s.bookings.checkoutDate,
            adultCount: s.bookings.adultCount,
            childrenCount: s.bookings.childrenCount,
            infantCount: s.bookings.infantCount,
            rentalCharge: s.bookings.rentalCharge,
            extraGuestCharge: s.bookings.extraGuestCharge,
            ownerDiscount: s.bookings.ownerDiscount,
            multipleNightsDiscount: s.bookings.multipleNightsDiscount,
            couponDiscount: s.bookings.couponDiscount,
            totalDiscount: s.bookings.totalDiscount,
            gstAmount: s.bookings.gstAmount,
            gstPercentage: s.bookings.gstPercentage,
            otaCommission: s.bookings.otaCommission,
            paymentGatewayCharge: s.bookings.paymentGatewayCharge,
            netOwnerRevenue: s.bookings.netOwnerRevenue,
            isPaid: s.bookings.isPaid,
            status: s.bookings.status,
            createdAt: s.bookings.createdAt,
            // Add missing fields
            bookingType: s.bookings.bookingType,
            bookingSource: s.bookings.bookingSource,
            bookingRemarks: s.bookings.bookingRemarks,
            specialRequests: s.bookings.specialRequests,
            updatedAt: s.bookings.updatedAt,
            // Add cancellation information
            cancellationId: s.cancellations.id,
            cancelledAt: s.cancellations.createdAt,
            refundAmount: s.cancellations.refundAmount,
            refundStatus: s.cancellations.refundStatus,
            cancellationType: s.cancellations.cancellationType,
          })
          .from(s.bookings)
          .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
          .where(eq(s.bookings.customerId, id))
          .orderBy(desc(s.bookings.createdAt));

        // Format bookings to match expected response
        const formattedBookings = await Promise.all(
          bookings.map(async (booking) => {
            // Get property details
            const [property] = await db
              .select()
              .from(s.properties)
              .where(eq(s.properties.id, booking.propertyId))
              .limit(1);

            // Simplified property data without manager/caretaker/owner for now

            return {
              booking_id: booking.id,
              property_id: booking.propertyId,
              property: property
                ? {
                    ...property,
                    // Simplified property data without manager/caretaker/owner for now
                    manager: null,
                    caretaker: null,
                    owner: null,
                  }
                : null,
              user: {
                name: customer.firstName + " " + (customer.lastName || ""),
                email: customer.email,
                phone: customer.mobileNumber,
                id: customer.id,
              },
              guests: {
                adult: booking.adultCount,
                children: booking.childrenCount,
                infant: booking.infantCount,
              },
              to_date: booking.checkoutDate,
              from_date: booking.checkinDate,
              booking_days: Math.ceil(
                (new Date(booking.checkoutDate).getTime() -
                  new Date(booking.checkinDate).getTime()) /
                  (1000 * 60 * 60 * 24)
              ),
              special_requests: booking.specialRequests || "",
              price_details: {
                totalDaysPrice: booking.rentalCharge,
                totalExtraPrice: booking.extraGuestCharge,
                totalPriceOrigional:
                  booking.rentalCharge + booking.extraGuestCharge,
                totalDiscount: booking.totalDiscount,
                couponDiscount: booking.couponDiscount,
                nightsDiscountsFee: booking.multipleNightsDiscount,
                nightsDiscountsFeePer: 0, // Calculate if needed
              },
              booking_amount: booking.netOwnerRevenue,
              source: booking.bookingSource || "Online",
              status: booking.status,
              isPaid: booking.isPaid,
              created_at: booking.createdAt,
              created_by: customer.mobileNumber,
              id: booking.id,
              // Add cancellation information
              cancelled_at: booking.cancelledAt || null,
              refund_amount: booking.refundAmount || 0,
              refund_status: booking.refundStatus || null,
              cancellation_type: booking.cancellationType || null,
            };
          })
        );

        // Format response to match expected structure
        const response = {
          otp: "", // Not needed for profile
          phone: customer.mobileNumber,
          email: customer.email,
          name: customer.firstName + " " + (customer.lastName || ""),
          first_name: customer.firstName,
          last_name: customer.lastName || "",
          alternate_contact: "", // Not in customer schema
          whatsapp_number: customer.mobileNumber, // Using mobile number
          address_details: "", // Not in customer schema
          created_at: customer.createdAt,
          created_by: "System", // Default value
          bookings: formattedBookings,
          FirebaseToken: await generateLegacyUserJWT(legacyUser),
          login_at: new Date().toISOString(),
          id: customer.id,
        };

        return c.json(response);
      } catch (error: any) {
        console.error("Error fetching profile:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to fetch profile",
          },
          500
        );
      }
    }
  )
  .post(
    "/profile/:id",
    requireLegacyUserAuth,
    zValidator("param", userIdParamSchema),
    zValidator("json", updateProfileSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const legacyUser = c.get("legacyUser");

        // Ensure user can only update their own profile
        if (legacyUser.uid !== id) {
          return c.json(
            {
              success: false,
              message: "Unauthorized access",
            },
            403
          );
        }

        const [updatedUser] = await db
          .update(s.users)
          .set({
            ...data,
            updatedAt: new Date().toISOString(),
            updatedBy: legacyUser.uid,
          })
          .where(eq(s.users.id, id))
          .returning();

        if (!updatedUser) {
          return c.json(
            {
              success: false,
              message: "User not found",
            },
            404
          );
        }

        return c.json({
          success: true,
          data: updatedUser,
        });
      } catch (error: any) {
        console.error("Error updating profile:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to update profile",
          },
          500
        );
      }
    }
  )
  .post(
    "/addItemToFavorite/:id",
    requireLegacyUserAuth,
    zValidator("param", userIdParamSchema),
    zValidator("json", addToFavoritesSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const newProperty = c.req.valid("json");
        const legacyUser = c.get("legacyUser");

        // Ensure user can only modify their own favorites
        if (legacyUser.uid !== id) {
          return c.json(
            {
              success: false,
              message: "Unauthorized access",
            },
            403
          );
        }

        const [user] = await db
          .select({ favorites: s.customers.favorites })
          .from(s.customers)
          .where(eq(s.customers.id, id))
          .limit(1);

        if (!user) {
          return c.json(
            {
              success: false,
              message: "User not found",
            },
            404
          );
        }

        // Remove existing item with same ID if exists
        const currentFavorites = (user.favorites as any[]) || [];
        const filteredFavorites = currentFavorites.filter(
          (item: any) => item !== newProperty.id
        );

        // Add new item
        const updatedFavorites = [...filteredFavorites, newProperty.id];

        const [updatedUser] = await db
          .update(s.customers)
          .set({
            favorites: updatedFavorites,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(s.customers.id, id))
          .returning();

        return c.json({
          success: true,
          data: updatedUser,
        });
      } catch (error: any) {
        console.error("Error adding to favorites:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to add to favorites",
          },
          500
        );
      }
    }
  )
  .post(
    "/removeItemFromFavorite/:id",
    requireLegacyUserAuth,
    zValidator("param", userIdParamSchema),
    zValidator("json", removeFromFavoritesSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const { id: propertyId } = c.req.valid("json");
        const legacyUser = c.get("legacyUser");

        // Ensure user can only modify their own favorites
        if (legacyUser.uid !== id) {
          return c.json(
            {
              success: false,
              message: "Unauthorized access",
            },
            403
          );
        }

        const [user] = await db
          .select({ favorites: s.customers.favorites })
          .from(s.customers)
          .where(eq(s.customers.id, id))
          .limit(1);

        if (!user) {
          return c.json(
            {
              success: false,
              message: "User not found",
            },
            404
          );
        }

        // Remove item with specified ID
        const currentFavorites = (user.favorites as any[]) || [];
        const updatedFavorites = currentFavorites.filter(
          (item: any) => item !== propertyId
        );

        const [updatedUser] = await db
          .update(s.customers)
          .set({
            favorites: updatedFavorites,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(s.customers.id, id))
          .returning();

        return c.json({
          success: true,
          data: updatedUser,
        });
      } catch (error: any) {
        console.error("Error removing from favorites:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to remove from favorites",
          },
          500
        );
      }
    }
  )

  // routes
  //   .get("/", requireLegacyUserAuth, async (c) => {
  //     try {
  //       const result = await db
  //         .select()
  //         .from(s.users)
  //         .orderBy(desc(s.users.createdAt));

  //       return c.json({
  //         success: true,
  //         data: result,
  //       });
  //     } catch (error: any) {
  //       console.error("Error fetching users:", error);
  //       return c.json(
  //         {
  //           success: false,
  //           message: error?.message || "Failed to fetch users",
  //         },
  //         500
  //       );
  //     }
  //   })

  // .post(
  //   "/paginate",
  //   requireLegacyUserAuth,
  //   zValidator("json", paginationSchema),
  //   async (c) => {
  //     try {
  //       const requestData = c.req.valid("json");
  //       const {
  //         perPage = 1000,
  //         orderBy = "createdAt",
  //         searchBy,
  //         searchKey,
  //         pageNumber,
  //         sortorder = "desc",
  //       } = requestData;

  //       let baseQuery = db.select().from(s.users).$dynamic();

  //       if (searchBy && searchKey) {
  //         if (searchBy === "firstName") {
  //           baseQuery = baseQuery.where(eq(s.users.firstName, searchKey));
  //         } else if (searchBy === "mobileNumber") {
  //           baseQuery = baseQuery.where(eq(s.users.mobileNumber, searchKey));
  //         } else if (searchBy === "email") {
  //           baseQuery = baseQuery.where(eq(s.users.email, searchKey));
  //         }
  //       }

  //       if (pageNumber && perPage) {
  //         const offset = (pageNumber - 1) * perPage;
  //         baseQuery = baseQuery.offset(offset).limit(perPage);
  //       }

  //       const result = await baseQuery;

  //       return c.json({
  //         success: true,
  //         data: result,
  //         totalCount: result.length,
  //         message: "Users paginated successfully",
  //       });
  //     } catch (error: any) {
  //       console.error("Error paginating users:", error);
  //       return c.json(
  //         {
  //           success: false,
  //           message: error?.message || "Failed to paginate users",
  //         },
  //         500
  //       );
  //     }
  //   }
  // )

  .get(
    "/:id",
    requireLegacyUserAuth,
    zValidator("param", userIdParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");

        const [user] = await db
          .select()
          .from(s.users)
          .where(eq(s.users.id, id))
          .limit(1);

        if (!user) {
          return c.json(
            {
              success: false,
              message: "User not found",
            },
            404
          );
        }

        return c.json({
          success: true,
          data: user,
        });
      } catch (error: any) {
        console.error("Error fetching user:", error);
        return c.json(
          {
            success: false,
            message: error?.message || "Failed to fetch user",
          },
          500
        );
      }
    }
  )

  .post("/", requireLegacyUserAuth, async (c) => {
    try {
      const data = await c.req.json();
      const legacyUser = c.get("legacyUser");

      const [newUser] = await db
        .insert(s.users)
        .values({
          ...data,
          favorites: data.favorites || [],
          bankAccounts: data.bankAccounts || [],
          addressDetails: data.addressDetails || {},
        })
        .returning();

      if (!newUser) {
        return c.json(
          {
            success: false,
            message: "Failed to create user",
          },
          409
        );
      }

      // TODO: Sync with external system if needed
      // const response = await axios.post(
      //   `${process.env.JARVIS_BACKEND}/createCustomerDbFromInstafarms`,
      //   data,
      //   { headers: { "Content-Type": "application/json" } }
      // );

      return c.json(
        {
          success: true,
          data: newUser,
        },
        201
      );
    } catch (error: any) {
      console.error("Error creating user:", error);
      return c.json(
        {
          success: false,
          message: error?.message || "Failed to create user",
        },
        500
      );
    }
  });

// routes.get("/enquiry/myenquiry", requireLegacyUserAuth, async (c) => {
//   try {
//     const legacyUser = c.get("legacyUser");

//     // Get customer's enquiries by phone number
//     const enquiries = await db
//       .select({
//         id: s.enquiries.id,
//         propertyId: s.enquiries.propertyId,
//         firstName: s.enquiries.firstName,
//         lastName: s.enquiries.lastName,
//         email: s.enquiries.email,
//         phoneNumber: s.enquiries.phoneNumber,
//         enquiryType: s.enquiries.enquiryType,
//         message: s.enquiries.message,
//         status: s.enquiries.status,
//         createdAt: s.enquiries.createdAt,
//         updatedAt: s.enquiries.updatedAt,
//       })
//       .from(s.enquiries)
//       .where(eq(s.enquiries.phoneNumber, legacyUser.phoneNumber))
//       .orderBy(desc(s.enquiries.createdAt));

//     // Format enquiries to match expected response
//     const formattedEnquiries = await Promise.all(
//       enquiries.map(async (enquiry) => {
//         // Get property details
//         const [property] = await db
//           .select()
//           .from(s.properties)
//           .where(eq(s.properties.id, enquiry.propertyId))
//           .limit(1);

//         return {
//           enquiry_id: enquiry.id,
//           property_id: enquiry.propertyId,
//           property: property
//             ? {
//                 ...property,
//                 // Simplified property data
//                 manager: null,
//                 caretaker: null,
//                 owner: null,
//               }
//             : null,
//           user: {
//             name: enquiry.firstName + " " + (enquiry.lastName || ""),
//             email: enquiry.email,
//             phone: enquiry.phoneNumber,
//             id: legacyUser.uid,
//           },
//           enquiry_type: enquiry.enquiryType,
//           message: enquiry.message,
//           status: enquiry.status,
//           created_at: enquiry.createdAt,
//           updated_at: enquiry.updatedAt,
//           id: enquiry.id,
//         };
//       })
//     );

//     return c.json({
//       success: true,
//       data: formattedEnquiries,
//       message: "Enquiries fetched successfully",
//     });
//   } catch (error: any) {
//     console.error("Error fetching enquiries:", error);
//     return c.json(
//       {
//         success: false,
//         message: error?.message || "Failed to fetch enquiries",
//       },
//       500
//     );
//   }
// });

export default userRoutes;
