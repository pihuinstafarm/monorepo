import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedEnquiries,
  seedUsers,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Enquiries API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedUsers();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedEnquiries();
  });

  describe("GET /enquiry", () => {
    it("should fetch all enquiries for admin", async () => {
      const response = await client.api.enquiry.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.enquiry.$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /enquiry/paginate", () => {
    it("should paginate enquiries for admin", async () => {
      const response = await client.api.enquiry.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 5,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should filter by search key", async () => {
      const response = await client.api.enquiry.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 5,
            searchKey: "test",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const response = await client.api.enquiry.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 5,
            orderBy: "createdAt",
            sortorder: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.enquiry.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 5,
        },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /enquiry/:id", () => {
    it("should fetch single enquiry by ID", async () => {
      // First create an enquiry
      const newEnquiry = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phoneNumber: "1234567890",
        enquiryType: "booking_enquiry",
        subject: "Test Subject",
        message: "Test Message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Test Property",
        propertySlug: "test-property",
        userId: uids.users.john,
        bookingDays: 2,
        bookingAmount: "100",
        checkinDate: "2025-01-01",
        checkoutDate: "2025-01-03",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 2,
      };

      const createResponse = await client.api.enquiry.$post(
        { json: newEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdEnquiry } = await createResponse.json();

      const response = await client.api.enquiry[":id"].$get(
        { param: { id: createdEnquiry.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("id", createdEnquiry.id);
      expect(data).toHaveProperty("firstName", "John");
      expect(data).toHaveProperty("enquiryType", "booking_enquiry");
    });

    it("should return 404 for non-existent enquiry", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.enquiry[":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Enquiry not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.enquiry[":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.enquiry[":id"].$get({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /enquiry", () => {
    it("should create a new enquiry successfully", async () => {
      const newEnquiry = {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phoneNumber: "9999999999",
        enquiryType: "booking_enquiry",
        subject: "Test Booking",
        message: "Test booking message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 3,
        bookingAmount: "15000",
        checkinDate: "2025-02-01",
        checkoutDate: "2025-02-04",
        adultCount: 4,
        childrenCount: 1,
        infantCount: 0,
        guestCount: 5,
      };

      const response = await client.api.enquiry.$post(
        { json: newEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("firstName", "Test");
      expect(data).toHaveProperty("enquiryType", "booking_enquiry");
      expect(data).toHaveProperty("propertyId", uids.properties.sunsetVilla);
    });

    it("should fail with missing required fields", async () => {
      const incompleteEnquiry = {
        firstName: "Test",
        // Missing many required fields
      };

      const response = await client.api.enquiry.$post(
        { json: incompleteEnquiry as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newEnquiry = {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phoneNumber: "9999999999",
        enquiryType: "booking_enquiry",
        subject: "Test Booking",
        message: "Test booking message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 3,
        bookingAmount: "15000",
        checkinDate: "2025-02-01",
        checkoutDate: "2025-02-04",
        adultCount: 4,
        childrenCount: 1,
        infantCount: 0,
        guestCount: 5,
      };

      const response = await client.api.enquiry.$post({
        json: newEnquiry,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /enquiry/:id", () => {
    it("should update enquiry successfully", async () => {
      // First create an enquiry
      const newEnquiry = {
        firstName: "Original",
        lastName: "User",
        email: "original@example.com",
        phoneNumber: "8888888888",
        enquiryType: "booking_enquiry",
        subject: "Original Subject",
        message: "Original message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 2,
        bookingAmount: "10000",
        checkinDate: "2025-03-01",
        checkoutDate: "2025-03-03",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 2,
      };

      const createResponse = await client.api.enquiry.$post(
        { json: newEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdEnquiry } = await createResponse.json();

      // Update the enquiry
      const updateData = {
        firstName: "Updated",
        subject: "Updated Subject",
        status: "in_progress",
      };

      const response = await client.api.enquiry[":id"].$patch(
        {
          param: { id: createdEnquiry.id },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("firstName", "Updated");
      expect(data).toHaveProperty("subject", "Updated Subject");
      expect(data).toHaveProperty("status", "in_progress");
    });

    it("should return 404 for non-existent enquiry", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { firstName: "Updated" };

      const response = await client.api.enquiry[":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Enquiry not found");
    });

    it("should fail without authentication", async () => {
      const updateData = { firstName: "Updated" };

      const response = await client.api.enquiry[":id"].$patch({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PUT /enquiry/:id", () => {
    it("should replace enquiry successfully", async () => {
      // First create an enquiry
      const newEnquiry = {
        firstName: "Original",
        lastName: "User",
        email: "original@example.com",
        phoneNumber: "7777777777",
        enquiryType: "booking_enquiry",
        subject: "Original Subject",
        message: "Original message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 2,
        bookingAmount: "10000",
        checkinDate: "2025-04-01",
        checkoutDate: "2025-04-03",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 2,
      };

      const createResponse = await client.api.enquiry.$post(
        { json: newEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdEnquiry } = await createResponse.json();

      // Replace the enquiry
      const replaceData = {
        firstName: "Replaced",
        lastName: "User",
        email: "replaced@example.com",
        phoneNumber: "6666666666",
        enquiryType: "booking_enquiry",
        subject: "Replaced Subject",
        message: "Replaced message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.jane,
        bookingDays: 4,
        bookingAmount: "20000",
        checkinDate: "2025-05-01",
        checkoutDate: "2025-05-05",
        adultCount: 6,
        childrenCount: 2,
        infantCount: 1,
        guestCount: 9,
      };

      const response = await client.api.enquiry[":id"].$put(
        {
          param: { id: createdEnquiry.id },
          json: replaceData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("firstName", "Replaced");
      expect(data).toHaveProperty("email", "replaced@example.com");
      // expect(data).toHaveProperty("bookingDays", 4);
    });

    it("should return 404 for non-existent enquiry", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const replaceData = {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phoneNumber: "9999999999",
        enquiryType: "booking_enquiry",
        subject: "Test Subject",
        message: "Test message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 2,
        bookingAmount: "10000",
        checkinDate: "2025-06-01",
        checkoutDate: "2025-06-03",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 2,
      };

      const response = await client.api.enquiry[":id"].$put(
        {
          param: { id: fakeId },
          json: replaceData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Enquiry not found");
    });

    it("should fail without authentication", async () => {
      const replaceData = {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phoneNumber: "9999999999",
        enquiryType: "booking_enquiry",
        subject: "Test Subject",
        message: "Test message",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 2,
        bookingAmount: "10000",
        checkinDate: "2025-07-01",
        checkoutDate: "2025-07-03",
        adultCount: 2,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 2,
      };

      const response = await client.api.enquiry[":id"].$put({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
        json: replaceData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /enquiry/:id", () => {
    it("should delete enquiry successfully", async () => {
      // First create an enquiry
      const newEnquiry = {
        firstName: "ToDelete",
        lastName: "User",
        email: "delete@example.com",
        phoneNumber: "5555555555",
        enquiryType: "booking_enquiry",
        subject: "Delete Subject",
        message: "This will be deleted",
        propertyId: uids.properties.sunsetVilla,
        propertyName: "Sunset Villa",
        propertySlug: "sunset-villa",
        userId: uids.users.john,
        bookingDays: 1,
        bookingAmount: "5000",
        checkinDate: "2025-08-01",
        checkoutDate: "2025-08-02",
        adultCount: 1,
        childrenCount: 0,
        infantCount: 0,
        guestCount: 1,
      };

      const createResponse = await client.api.enquiry.$post(
        { json: newEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdEnquiry } = await createResponse.json();

      const response = await client.api.enquiry[":id"].$delete(
        { param: { id: createdEnquiry.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { message } = await response.json();
      expect(message).toBe("Enquiry deleted successfully");

      // Verify deletion
      const getResponse = await client.api.enquiry[":id"].$get(
        { param: { id: createdEnquiry.id } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getResponse.status).toBe(404);
    });

    it("should return 404 for non-existent enquiry", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.enquiry[":id"].$delete(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Enquiry not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.enquiry[":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.enquiry[":id"].$delete({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
      });

      expect(response.status).toBe(401);
    });
  });
});
