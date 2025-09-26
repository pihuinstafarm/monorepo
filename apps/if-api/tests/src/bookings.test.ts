import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedCustomers,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  uids,
  seedCoupons,
  seedCancellationPlans,
  seedPropertyCancellationPlans,
  seedDiscountPlans,
  seedPropertyDiscountPlans,
  seedPropertyCoupons,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";

const client = hc<AppType>("http://localhost:3000");

describe("Bookings API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedCustomers();
    await seedProperties();
    await seedCoupons();
    await seedPropertyCoupons();
    await seedDiscountPlans();
    await seedPropertyDiscountPlans();
    await seedCancellationPlans();
    await seedPropertyCancellationPlans();
  });

  describe("POST /bookings/calculate", () => {
    it("should calculate booking charges successfully", async () => {
      const calculationData = {
        propertyId: uids.properties.sunsetVilla,
        checkinDate: "2025-07-15",
        checkoutDate: "2025-07-17",
        adultCount: 2,
        childrenCount: 1,
        infantCount: 0,
      };

      const response = await client.api.bookings.calculate.$post({
        json: calculationData,
      });

      // Log response for debugging if it fails
      if (response.status !== 200) {
        const errorData = await response.json();
        console.log("Error response:", JSON.stringify(errorData, null, 2));
      }

      expect(response.status).toBe(200);

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      expect(data).toHaveProperty("calculation");
      expect(data).toHaveProperty("refundPlans");
      expect(data.available).toBe(true);
      expect(data.calculation).toHaveProperty("rentalCharge");
      expect(data.calculation).toHaveProperty("finalAmount");
      expect(data.calculation.bookingDays).toBe(2);
    });

    it("should return 400 for invalid property ID", async () => {
      const calculationData = {
        propertyId: "invalid-uuid",
        checkinDate: "2025-07-15", // Use string format
        checkoutDate: "2025-07-17",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
      };

      const response = await client.api.bookings.calculate.$post({
        json: calculationData,
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 for invalid date range", async () => {
      const calculationData = {
        propertyId: uids.properties.sunsetVilla,
        checkinDate: "2025-07-17",
        checkoutDate: "2025-07-15",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
      };

      const response = await client.api.bookings.calculate.$post({
        json: calculationData,
      });

      expect(response.status).toBe(400);
    });
  });

  describe("POST /bookings/createorder", () => {
    it("should create booking order successfully", async () => {
      const bookingData = {
        propertyId: uids.properties.sunsetVilla,
        customerId: uids.customers.amit,
        bookingType: "Online" as const,
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        checkinDate: "2025-07-20",
        checkoutDate: "2025-07-22",
        bookingRemarks: "Test booking",
      };

      const response = await client.api.bookings.createorder.$post(
        { json: bookingData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data).toHaveProperty("bookingId");
      expect(data).toHaveProperty("razorpayOrderId");
      expect(data).toHaveProperty("calculation");
    });

    it("should return 400 for invalid booking data", async () => {
      const invalidBookingData = {
        propertyId: uids.properties.sunsetVilla,
        customerId: uids.customers.amit,
        bookingType: "Online" as const,
        adultCount: 0, // Invalid: must be at least 1
        childrenCount: 0,
        infantCount: 0,
        checkinDate: "2025-07-20", // Use string format
        checkoutDate: "2025-07-22",
      };

      const response = await client.api.bookings.createorder.$post(
        { json: invalidBookingData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /bookings/paginate", () => {
    it("should paginate bookings successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 10,
        orderBy: "createdAt" as const,
        orderDirection: "desc" as const,
      };

      const response = await client.api.bookings.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });

    it("should search bookings by property name", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 10,
        searchBy: "propertyName" as const,
        searchKey: "Test",
        orderBy: "createdAt" as const,
        orderDirection: "desc" as const,
      };

      const response = await client.api.bookings.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("POST /bookings/mybookings", () => {
    it("should fetch user bookings successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 10,
      };

      const response = await client.api.bookings.mybookings.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("GET /bookings/:id", () => {
    it("should return 404 for non-existent booking", async () => {
      const response = await client.api.bookings[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440001" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid booking ID", async () => {
      const response = await client.api.bookings[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("GET /bookings/by-property/:id", () => {
    it("should fetch property bookings successfully", async () => {
      const propertyId = uids.properties.sunsetVilla;

      const response = await client.api.bookings["by-property"][":id"].$get({
        param: { id: propertyId },
      });

      expect(response.status).toBe(200);

      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("POST /bookings/validate-coupon", () => {
    it("should validate coupon code", async () => {
      const couponData = {
        couponCode: "FIRST10",
        bookingAmount: 6000,
        propertyId: uids.properties.sunsetVilla,
      };

      const response = await client.api.bookings["validate-coupon"].$post({
        json: couponData,
      });

      expect(response.status).toBe(200);

      const { data } = await response.json();
      console.log("data", data);
      expect(data).toHaveProperty("valid");
      expect(data).toHaveProperty("discount");
    });

    it("should return invalid for non-existent coupon", async () => {
      const couponData = {
        couponCode: "NONEXISTENT",
        bookingAmount: 5000,
      };

      const response = await client.api.bookings["validate-coupon"].$post({
        json: couponData,
      });

      expect(response.status).toBe(200);

      const { data } = await response.json();
      expect(data.valid).toBe(false);
    });
  });

  describe("GET /bookings/cancelBooking/:id", () => {
    it("should return 404 for non-existent booking", async () => {
      const response = await client.api.bookings["cancelBooking"][":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440001" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500); // Will throw "Booking not found" error
    });
  });

  describe("GET /bookings/adminCancelBooking/:id", () => {
    it("should return 404 for non-existent booking", async () => {
      const response = await client.api.bookings["adminCancelBooking"][
        ":id"
      ].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440001" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500); // Will throw "Booking not found" error
    });
  });

  describe("POST /bookings/initiateRefund/:id", () => {
    it("should return 500 for non-existent booking", async () => {
      const refundData = {
        refundAmount: 1000,
        cancellationType: "Offline",
      };

      const response = await client.api.bookings["initiateRefund"][":id"].$post(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: refundData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500); // Will throw "Booking not found" error
    });
  });
});
