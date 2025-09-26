import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, ilike } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { requireAuth, requireUserAuth } from "../middleware/auth.ts";
import { requireLegacyUserAuth } from "../middleware/user-legacy-auth.ts";
import BookingService from "@repo/services/booking-service";
import { zValidator } from "@hono/zod-validator";
import bookingMapper from "../middleware/mappers/bookings.ts";
import { legacyPropertiesMapper } from "../middleware/mappers/properties.ts";

const routes = new Hono();

const createBookingSchema = z
  .object({
    propertyId: z.string().uuid(),
    customerId: z.string().uuid(),
    bookingType: z.enum(["Online", "Offline"]),
    adultCount: z.number().int().min(1),
    childrenCount: z.number().int().min(0),
    infantCount: z.number().int().min(0),
    checkinDate: z.string().transform((str) => new Date(str)),
    checkoutDate: z.string().transform((str) => new Date(str)),
    bookingRemarks: z.string().nullish(),
    specialRequests: z.string().nullish(),
    couponCode: z.string().nullish(),
  })
  .refine((data) => data.checkoutDate > data.checkinDate, {
    message: "Checkout date must be after checkin date",
    path: ["checkoutDate"],
  });

const bookingCalculationSchema = z
  .object({
    propertyId: z.string().uuid(),
    checkinDate: z.string().transform((str) => new Date(str)),
    checkoutDate: z.string().transform((str) => new Date(str)),
    adultCount: z.number().int().min(1),
    childrenCount: z.number().int().min(0),
    infantCount: z.number().int().min(0),
    couponCode: z.string().optional(),
  })
  .refine((data) => data.checkoutDate > data.checkinDate, {
    message: "Checkout date must be after checkin date",
    path: ["checkoutDate"],
  });

const paginationSchema = z.object({
  pageNumber: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["propertyName", "customerName", "bookingId"]).optional(),
  orderBy: z
    .enum(["createdAt", "checkinDate", "checkoutDate"])
    .default("createdAt"),
  orderDirection: z.enum(["asc", "desc"]).default("desc"),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid booking ID format"),
});

const updateBookingSchema = z.object({
  razorpay_order_id: z.string(),
  payment_option: z.string().optional(),
  razorpay_payment_id: z.string(),
});
const refundInitSchema = z.object({
  refundAmount: z.number().optional(),
  cancellationType: z.string().optional(),
});
const validateCouponSchema = z.object({
  couponCode: z.string(),
  bookingAmount: z.number(),
  propertyId: z.string().uuid().optional(),
});
const myBookingsSchema = z.object({
  pageNumber: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
});

const bookings = routes
  // Calculate booking charges (public endpoint for pricing)
  .post(
    "/calculate",
    bookingMapper.mapLegacyCalculationRequest,
    zValidator("json", bookingCalculationSchema),
    bookingMapper.mapNewCalculationResponse,
    async (c) => {
      try {
        const body = c.req.valid("json");

        const isAvailable = await BookingService.checkAvailability(
          body.propertyId,
          body.checkinDate,
          body.checkoutDate
        );

        if (!isAvailable) {
          return c.json(
            { error: "Property not available for selected dates" },
            400
          );
        }

        const calculation = await BookingService.calculateBookingCharges(body);

        const refundPlans = await BookingService.getRefundPlans(
          body.propertyId,
          body.checkinDate,
          calculation.bookingDays
        );

        return c.json(
          {
            calculation,
            refundPlans,
            available: true,
          },
          200
        );
      } catch (error) {
        if (error instanceof z.ZodError) {
          return c.json(
            { error: "Invalid calculation data", details: error.errors },
            400
          );
        }
        return c.json(
          {
            error:
              error instanceof Error
                ? error.message
                : "Failed to calculate booking charges",
          },
          500
        );
      }
    }
  )
  // Create booking order
  .post(
    "/createorder",
    requireLegacyUserAuth,
    bookingMapper.mapLegacyBookingRequest,
    zValidator("json", createBookingSchema),
    bookingMapper.mapNewBookingResponse,
    async (c) => {
      try {
        const validatedData = c.req.valid("json");
        const legacyUser = c.get("legacyUser");
        const { booking, calc } = await BookingService.createBooking(
          {
            ...validatedData,
            couponCode: validatedData.couponCode || undefined,
            bookingRemarks: validatedData.bookingRemarks || undefined,
            specialRequests: validatedData.specialRequests || undefined,
          },
          { uid: legacyUser.uid }
        );

        if (!booking) {
          throw new Error("Failed to create booking");
        }

        const receipt = `${legacyUser.PhoneNumber}-INSF-${Date.now()}`;

        const order = await BookingService.createRazorpayOrder(
          calc.finalAmount,
          receipt,
          {
            bookingId: booking!.id,
            propertyId: validatedData.propertyId,
          }
        );
        console.log(order, "RAZORPAY ORDER");

        const [property] = await db
          .select()
          .from(s.properties)
          .where(eq(s.properties.id, validatedData.propertyId))
          .limit(1);

        const [user] = await db
          .select()
          .from(s.customers)
          .where(eq(s.customers.id, legacyUser.uid))
          .limit(1);

        const newBooking = {
          booking_id: booking!.id,
          property_id: validatedData.propertyId,
          property: property,
          user: {
            name: user?.firstName || "",
            email: user?.email || "",
            phone: user?.mobileNumber || "",
            id: user?.id || legacyUser.uid,
          },
          guests: {
            adult: validatedData.adultCount,
            children: validatedData.childrenCount,
            infant: validatedData.infantCount,
          },
          to_date: validatedData.checkoutDate.toISOString().split("T")[0],
          from_date: validatedData.checkinDate.toISOString().split("T")[0],
          booking_days: calc.bookingDays,
          special_requests: validatedData.specialRequests || "",
          price_details: {
            totalDaysPrice: calc.rentalCharge,
            totalExtraPrice: calc.extraGuestCharge,
            totalPriceOrigional: calc.rentalCharge + calc.extraGuestCharge,
            totalDiscount: calc.totalDiscount,
            couponDiscount: calc.couponDiscount,
            nightsDiscountsFee: calc.multipleNightsDiscount,
            nightsDiscountsFeePer: calc.multipleNightsDiscount > 0 ? 5 : 0,
          },
          booking_amount: calc.finalAmount,
          source: "Online",
          status: "Pending",
          created_at: new Date().toISOString().replace("T", " ").split(".")[0],
          created_by: legacyUser.uid,
          id: order.receipt,
        };

        return c.json(
          {
            success: true,
            order: order,
            newBooking: newBooking,
          },
          201
        );
      } catch (error: any) {
        console.error(error);
        if (error instanceof z.ZodError) {
          return c.json(
            {
              success: false,
              error: {
                issues: error.errors,
                name: "ZodError",
              },
            },
            400
          );
        }
        return c.json(
          {
            success: false,
            error: error instanceof Error ? error.message : String(error),
          },
          500
        );
      }
    }
  )
  .post(
    "/updatebooking",
    requireLegacyUserAuth,
    zValidator("json", updateBookingSchema),
    bookingMapper.mapNewBookingResponse,
    async (c) => {
      try {
        console.log('🚀 STARTED API ENDPOINT - /updatebooking');
        const { razorpay_payment_id } = c.req.valid("json");
        console.log('💳 Received payment ID:', razorpay_payment_id);
        
        console.log('🔍 Getting payment status from Razorpay...');
        const tx = await BookingService.getPaymentStatus(razorpay_payment_id);
        console.log('💳 Payment status response:', { 
          success: !!(tx as any).id, 
          amount: (tx as any).amount,
          status: (tx as any).status,
          notes: (tx as any).notes,
          bookingId: (tx as any).notes?.bookingId
        });
        if ((tx as any).error) {
          console.log('❌ Payment status error:', (tx as any).error);
          return c.json(
            {
              success: false,
              data: null,
              message: (tx as any).error.description,
            },
            400
          );
        }

        // Confirm payment & notify
        const legacyUser = c.get("legacyUser");
        const bookingId = (tx as any).notes?.bookingId;
        
        console.log('📋 Confirming booking:', {
          bookingId: bookingId,
          userId: legacyUser.uid,
          txId: (tx as any).id
        });
        
        if (!bookingId) {
          console.log('❌ No bookingId found in transaction notes!');
          return c.json(
            {
              success: false,
              data: null,
              message: 'Booking ID not found in payment transaction',
            },
            400
          );
        }
        
        const result = await BookingService.confirmBooking(
          bookingId,
          tx,
          legacyUser.uid
        );
        return c.json(
          {
            success: true,
            bookingId: result.bookingId,
            paymentId: result.paymentId,
          },
          200
        );
      } catch (error: any) {
        console.error(error);
        console.error("Error updating booking:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : String(error),
          },
          500
        );
      }
    }
  )
  // Get all bookings with pagination
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const { pageNumber, perPage, searchBy } = c.req.valid("json");
        const offset = (pageNumber - 1) * perPage;

        const query = db
          .select({
            id: s.bookings.id,
            propertyId: s.bookings.propertyId,
            customerId: s.bookings.customerId,
            bookingType: s.bookings.bookingType,
            bookingSource: s.bookings.bookingSource,
            adultCount: s.bookings.adultCount,
            childrenCount: s.bookings.childrenCount,
            infantCount: s.bookings.infantCount,
            checkinDate: s.bookings.checkinDate,
            checkoutDate: s.bookings.checkoutDate,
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
            createdAt: s.bookings.createdAt,
            property: s.properties,
            customer: s.customers,
          })
          .from(s.bookings)
          .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
          .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
          .$dynamic();

        if (searchBy && searchBy === "propertyName") {
          query.where(
            ilike(
              s.properties.propertyName,
              `%${c.req.valid("json").searchKey}%`
            )
          );
        } else if (searchBy && searchBy === "customerName") {
          query.where(
            ilike(s.customers.firstName, `%${c.req.valid("json").searchKey}%`)
          );
        }

        const result = await query
          .orderBy(desc(s.bookings.createdAt))
          .limit(perPage)
          .offset(offset);

        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error(error);
        console.error("Error paginating bookings:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  // Get my bookings (user-specific)
  .post(
    "/mybookings",
    requireLegacyUserAuth,
    zValidator("json", myBookingsSchema),
    async (c) => {
      try {
        const { pageNumber, perPage } = c.req.valid("json");
        const legacyUser = c.get("legacyUser");

        const offset = (pageNumber - 1) * perPage;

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
            createdAt: s.bookings.createdAt,
          })
          .from(s.bookings)
          .where(eq(s.bookings.customerId, legacyUser.uid))
          .orderBy(desc(s.bookings.createdAt))
          .limit(perPage)
          .offset(offset);

        // Fetch complete property data for each booking
        const result = await Promise.all(
          bookings.map(async (booking) => {
            const propertyData = await db
              .select()
              .from(s.propertyDetailView)
              .where(eq(s.propertyDetailView.id, booking.propertyId))
              .limit(1);

            return {
              ...booking,
              property: propertyData[0] || null,
            };
          })
        );

        // Return the booking data with complete property information including cancellation plans
        return c.json({ data: result }, 200);
      } catch (error) {
        return c.json({ error: "Failed to fetch user bookings" }, 500);
      }
    }
  )
  // Get booking by ID
  .get("/:id", requireAuth, bookingMapper.mapNewBookingResponse, async (c) => {
    try {
      const { id } = idParamSchema.parse({ id: c.req.param("id") });

      const result = await db
        .select({
          booking: s.bookings,
          property: s.properties,
          customer: s.customers,
        })
        .from(s.bookings)
        .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
        .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
        .where(eq(s.bookings.id, id))
        .limit(1);

      if (result.length === 0) {
        return c.json({ error: "Booking not found" }, 404);
      }

      return c.json({ data: result[0] }, 200);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json(
          { error: "Invalid booking ID format", details: error.errors },
          400
        );
      }
      console.error("Error fetching booking:", error);
      return c.json({ error: "Failed to fetch booking" }, 500);
    }
  })
  // Get bookings by property ID
  .get("/by-property/:id", bookingMapper.mapNewBookingResponse, async (c) => {
    try {
      const propertyId = c.req.param("id");

      const result = await db
        .select()
        .from(s.bookings)
        .where(eq(s.bookings.propertyId, propertyId))
        .orderBy(desc(s.bookings.createdAt));

      return c.json({ data: result }, 200);
    } catch (error) {
      console.error("Error fetching property bookings:", error);
      return c.json({ error: "Failed to fetch property bookings" }, 500);
    }
  })
  // Initiate refund
  .post(
    "/initiateRefund/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    bookingMapper.mapLegacyRefundRequest,
    zValidator("json", refundInitSchema),
    bookingMapper.mapNewRefundResponse,
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const { refundAmount, cancellationType } = c.req.valid("json");
        const adminUser = c.get("authUser");
        const result = await BookingService.adminCancelBooking(id, {
          id: adminUser.uid,
          email: adminUser.email,
        });
        return c.json(
          {
            success: true,
            cancellation: result.cancellation,
            refundAmount: result.refundAmount,
          },
          200
        );
      } catch (error: any) {
        console.error(error);
        if (error instanceof z.ZodError) {
          return c.json({ error: "Invalid data", details: error.errors }, 400);
        }
        console.error("Error initiating refund:", error);
        return c.json({ error: "Failed to initiate refund" }, 500);
      }
    }
  )
  // Validate coupon code
  .post(
    "/validate-coupon",
    zValidator("json", validateCouponSchema),
    async (c) => {
      try {
        const { couponCode, bookingAmount, propertyId } = c.req.valid("json");
        const result = await BookingService.validateCoupon(
          couponCode,
          bookingAmount,
          propertyId
        );
        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error(error);
        console.error("Error validating coupon:", error);
        return c.json(
          { valid: false, discount: 0, message: "Failed to validate coupon" },
          500
        );
      }
    }
  )
  // User cancel booking (matches old controller's GET /cancelBooking/:id)
  .get("/cancelBooking/:id", requireLegacyUserAuth, async (c) => {
    try {
      const bookingId = c.req.param("id");
      const legacyUser = c.get("legacyUser");

      const result = await BookingService.userCancelBooking(
        bookingId,
        legacyUser.uid
      );

      return c.json(result, 200);
    } catch (error: any) {
      console.error(error);
      console.error("Error cancelling booking:", error);
      return c.json(
        {
          success: false,
          message: error instanceof Error ? error.message : String(error),
        },
        500
      );
    }
  })
  // Admin cancel booking (matches old controller's GET /adminCancelBooking/:id)
  .get("/adminCancelBooking/:id", requireAuth, async (c) => {
    try {
      const bookingId = c.req.param("id");
      const adminUser = c.get("authUser");

      const result = await BookingService.adminCancelBooking(bookingId, {
        id: adminUser.uid,
        email: adminUser.email,
      });

      return c.json(
        {
          success: true,
          cancellation: result.cancellation,
          refundAmount: result.refundAmount,
        },
        200
      );
    } catch (error: any) {
      console.error(error);
      console.error("Error admin cancelling booking:", error);
      return c.json(
        {
          success: false,
          message: error instanceof Error ? error.message : String(error),
        },
        500
      );
    }
  })
  // Direct booking creation (matches old POST /)
  .post(
    "/",
    requireAuth,
    bookingMapper.mapLegacyBookingRequest,
    zValidator("json", createBookingSchema),
    bookingMapper.mapNewBookingResponse,
    async (c) => {
      try {
        const validatedData = c.req.valid("json");
        const authUser = c.get("authUser");

        const { booking, calc } = await BookingService.createBooking(
          {
            ...validatedData,
            couponCode: validatedData.couponCode || undefined,
            bookingRemarks: validatedData.bookingRemarks || undefined,
            specialRequests: validatedData.specialRequests || undefined,
          },
          { uid: authUser.uid }
        );

        return c.json(
          {
            success: true,
            data: {
              booking,
              calculation: calc,
            },
            message: "Booking created successfully",
          },
          201
        );
      } catch (error: any) {
        console.error(error);
        console.error("Error creating booking:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : String(error),
          },
          500
        );
      }
    }
  )
  // Jarvis booking integration (matches old POST /jarvisBooking)
  .post("/jarvisBooking", async (c) => {
    try {
      // TODO: Implement Jarvis booking integration
      // This would process bookings from external Jarvis system
      return c.json(
        {
          success: false,
          message: "Jarvis booking integration not yet implemented",
        },
        501
      );
    } catch (error: any) {
      console.error(error);
      console.error("Error processing Jarvis booking:", error);
      return c.json(
        {
          success: false,
          message: "Failed to process Jarvis booking",
        },
        500
      );
    }
  })
  // Jarvis sync endpoint (matches old POST /jarvis-sync)
  .post("/jarvis-sync", async (c) => {
    try {
      // TODO: Implement Jarvis sync functionality
      // This would sync pending events with Jarvis system
      return c.json(
        {
          success: false,
          message: "Jarvis sync not yet implemented",
        },
        501
      );
    } catch (error: any) {
      console.error(error);
      console.error("Error syncing with Jarvis:", error);
      return c.json(
        {
          success: false,
          message: "Failed to sync with Jarvis",
        },
        500
      );
    }
  })
  .get("/deletePendingBooking/:id", requireLegacyUserAuth, async (c) => {
    try {
      const bookingId = c.req.param("id");
      const legacyUser = c.get("legacyUser");

      // Validate that the ID is a valid UUID
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)) {
        return c.json(
          {
            success: false,
            message: "Invalid booking ID format. Expected UUID.",
          },
          400
        );
      }

      const booking = await BookingService.getBookingById(bookingId);
      if (!booking) {
        return c.json({ success: true });
      }

      if (booking.booking.status === "pending" && !booking.booking.isPaid) {
        await db.delete(s.bookings).where(eq(s.bookings.id, bookingId));
      }

      return c.json({ success: true });
    } catch (error: any) {
      console.error(error);
      return c.json(
        {
          success: false,
          message: error instanceof Error ? error.message : String(error),
        },
        500
      );
    }
  })
  .get("/", requireAuth, bookingMapper.mapNewBookingResponse, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.bookings)
        .orderBy(desc(s.bookings.createdAt));

      return c.json({ data: result });
    } catch (error: any) {
      console.error(error);
      return c.json(
        {
          success: false,
          message: error instanceof Error ? error.message : String(error),
        },
        500
      );
    }
  });

export default bookings;
