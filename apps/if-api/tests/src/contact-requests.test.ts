import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedEnquiries,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
const app = hc<AppType>("http://localhost:3000");
describe("Contact Requests API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedEnquiries();
  });

  describe("GET /contact-requests", () => {
    it("should fetch all contact requests with admin auth", async () => {
      const res = await app.api["contact-request"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
      expect(data.data.length).toBeGreaterThan(0);
      expect(data.data[0]).toHaveProperty("id");
      expect(data.data[0]).toHaveProperty("firstName");
      expect(data.data[0]).toHaveProperty("email");
      expect(data.data[0]).toHaveProperty("enquiryType");
    });

    it("should fail without authentication", async () => {
      const res = await app.api["contact-request"].$get();
      expect(res.status).toBe(401);
    });
  });

  describe("POST /contact-requests/paginate", () => {
    it("should paginate contact requests successfully", async () => {
      const res = await app.api["contact-request"].paginate.$post(
        {
          json: {
            enquiryType: "property_enquiry",
            pageNumber: 1,
            perPage: 10,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
    });

    it("should filter by search key and search by field", async () => {
      const res = await app.api["contact-request"].paginate.$post(
        {
          json: {
            enquiryType: "property_enquiry",
            pageNumber: 1,
            perPage: 10,
            searchKey: "Rajesh",
            searchBy: "firstName",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const res = await app.api["contact-request"].paginate.$post(
        {
          json: {
            enquiryType: "property_enquiry",
            pageNumber: 1,
            perPage: 10,
            orderBy: "firstName",
            sortorder: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
    });

    it("should fail with invalid enquiry type", async () => {
      const res = await app.api["contact-request"].paginate.$post(
        {
          json: {
            enquiryType: "invalid_type",
            pageNumber: 1,
            perPage: 10,
          },
        } as any,
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without admin authentication", async () => {
      const res = await app.api["contact-request"].paginate.$post({
        json: {
          enquiryType: "property_enquiry",
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /contact-requests/:id", () => {
    it("should fetch a contact request by ID", async () => {
      // Get existing contact request ID from seeded data
      const listRes = await app.api["contact-request"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const listData = await listRes.json();
      const contactRequestId = listData.data[0].id;

      const res = await app.api["contact-request"][":id"].$get(
        { param: { id: contactRequestId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("id", contactRequestId);
      expect(data.data).toHaveProperty("firstName");
      expect(data.data).toHaveProperty("email");
    });

    it("should return 404 for non-existent contact request", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const res = await app.api["contact-request"][":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toBe("Contact request not found");
    });

    it("should fail with invalid UUID format", async () => {
      const res = await app.api["contact-request"][":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const res = await app.api["contact-request"][":id"].$get({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
      });
      expect(res.status).toBe(401);
    });
  });

  describe("POST /contact-requests", () => {
    it("should create a new contact request with user auth", async () => {
      const newContactRequest = {
        enquiryType: "contact_request",
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        phoneNumber: "9876543219",
        subject: "General Inquiry",
        message: "I have a question about your services.",
        status: "pending",
        eventType: "general_contact",
      };

      const res = await app.api["contact-request"].$post(
        { json: newContactRequest },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.data).toHaveProperty("id");
      expect(data.data).toHaveProperty("firstName", "John");
      expect(data.data).toHaveProperty("email", "john.doe@example.com");
      expect(data.data).toHaveProperty("enquiryType", "contact_request");
    });

    it("should create a property enquiry with optional fields", async () => {
      const propertyEnquiry = {
        enquiryType: "property_enquiry",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
        phoneNumber: "9876543220",
        subject: "Property Booking",
        message: "I want to book a villa for vacation.",
        status: "pending",
        eventType: "property_enquiry",
        city: "Mumbai",
        propertyName: "Beach Villa",
        roomsCount: "3",
        checkinDate: "2024-04-01",
        checkoutDate: "2024-04-05",
        guestCount: 4,
      };

      const res = await app.api["contact-request"].$post(
        { json: propertyEnquiry },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.data).toHaveProperty("enquiryType", "property_enquiry");
      expect(data.data).toHaveProperty("city", "Mumbai");
      expect(data.data).toHaveProperty("guestCount", 4);
    });

    it("should fail with invalid enquiry type", async () => {
      const invalidRequest = {
        enquiryType: "invalid_type",
        firstName: "Test",
        email: "test@example.com",
        subject: "Test",
        message: "Test message",
        status: "pending",
        eventType: "general_contact",
      };

      const res = await app.api["contact-request"].$post(
        { json: invalidRequest as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail with missing required fields", async () => {
      const incompleteRequest = {
        enquiryType: "contact_request",
        firstName: "Test",
        // Missing email, subject, message, status, eventType
      };

      const res = await app.api["contact-request"].$post(
        { json: incompleteRequest as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without user authentication", async () => {
      const newRequest = {
        enquiryType: "contact_request",
        firstName: "Test",
        email: "test@example.com",
        subject: "Test",
        message: "Test message",
        status: "pending",
        eventType: "general_contact",
      };

      const res = await app.api["contact-request"].$post({
        json: newRequest,
      });

      expect(res.status).toBe(401);
    });
  });

  describe("PATCH /contact-requests/:id", () => {
    it("should update contact request fields", async () => {
      // Create a contact request to update
      const newRequest = {
        enquiryType: "contact_request",
        firstName: "UpdateTest",
        email: "update.test@example.com",
        subject: "Update Test",
        message: "This will be updated",
        status: "pending",
        eventType: "general_contact",
      };

      const createRes = await app.api["contact-request"].$post(
        { json: newRequest },
        { headers: { authorization: TEST_TOKEN } }
      );
      const createData = await createRes.json();
      const contactRequestId = createData.data.id;

      const updateData = {
        status: "in_progress",
        message: "Updated message content",
        viewed: 1,
      };

      const res = await app.api["contact-request"][":id"].$patch(
        {
          param: { id: contactRequestId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("status", "in_progress");
      expect(data.data).toHaveProperty("message", "Updated message content");
      expect(data.data).toHaveProperty("viewed", 1);
    });

    it("should partially update with only some fields", async () => {
      // Create a contact request to update
      const newRequest = {
        enquiryType: "contact_request",
        firstName: "PartialTest",
        email: "partial.test@example.com",
        subject: "Partial Test",
        message: "This will be partially updated",
        status: "pending",
        eventType: "general_contact",
      };

      const createRes = await app.api["contact-request"].$post(
        { json: newRequest },
        { headers: { authorization: TEST_TOKEN } }
      );
      const createData = await createRes.json();
      const contactRequestId = createData.data.id;

      const updateData = {
        status: "resolved",
      };

      const res = await app.api["contact-request"][":id"].$patch(
        {
          param: { id: contactRequestId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("status", "resolved");
    });

    it("should return 404 for non-existent contact request", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { status: "closed" };

      const res = await app.api["contact-request"][":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toBe("Contact request not found");
    });

    it("should fail with invalid status", async () => {
      // Create a contact request to update
      const newRequest = {
        enquiryType: "contact_request",
        firstName: "InvalidTest",
        email: "invalid.test@example.com",
        subject: "Invalid Test",
        message: "This will have invalid update",
        status: "pending",
        eventType: "general_contact",
      };

      const createRes = await app.api["contact-request"].$post(
        { json: newRequest },
        { headers: { authorization: TEST_TOKEN } }
      );
      const createData = await createRes.json();
      const contactRequestId = createData.data.id;

      const updateData = {
        status: "invalid_status",
      };

      const res = await app.api["contact-request"][":id"].$patch(
        {
          param: { id: contactRequestId },
          json: updateData as any,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without admin authentication", async () => {
      const updateData = { status: "closed" };

      const res = await app.api["contact-request"][":id"].$patch({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
        json: updateData,
      });

      expect(res.status).toBe(401);
    });
  });

  describe("DELETE /contact-requests/:id", () => {
    it("should delete a contact request", async () => {
      // Create a contact request to delete
      const newRequest = {
        enquiryType: "contact_request",
        firstName: "DeleteTest",
        email: "delete.test@example.com",
        subject: "Delete Test",
        message: "This will be deleted",
        status: "pending",
        eventType: "general_contact",
      };

      const createRes = await app.api["contact-request"].$post(
        { json: newRequest },
        { headers: { authorization: TEST_TOKEN } }
      );
      const createData = await createRes.json();
      const contactRequestId = createData.data.id;

      const res = await app.api["contact-request"][":id"].$delete(
        { param: { id: contactRequestId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Contact request deleted successfully");

      // Verify deletion
      const getRes = await app.api["contact-request"][":id"].$get(
        { param: { id: contactRequestId } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getRes.status).toBe(404);
    });

    it("should fail with invalid UUID format", async () => {
      const res = await app.api["contact-request"][":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without admin authentication", async () => {
      const res = await app.api["contact-request"][":id"].$delete({
        param: { id: "123e4567-e89b-12d3-a456-426614174000" },
      });

      expect(res.status).toBe(401);
    });
  });
});
