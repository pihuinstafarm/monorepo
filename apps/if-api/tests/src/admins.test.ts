import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const ADMIN_ID = uids.ADMIN_ID;

const client = hc<AppType>("http://localhost:3000");

describe("Admins API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
  });

  describe("GET /admins/:id", () => {
    it("should fetch admin details successfully", async () => {
      const response = await client.api.admins[":id"].$get(
        { param: { id: ADMIN_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      console.log("Admin Data:", data);
      expect(data.firstName).toBe("Super");
      expect(data.lastName).toBe("Admin");
      expect(data.email).toBe("piyush@instafarms.in");
    });

    it("should return 404 for non-existent admin", async () => {
      const response = await client.api.admins[":id"].$get(
        { param: { id: "non-existent-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400); // Should be 400 due to invalid UUID format
    });
  });

  describe("POST /admins", () => {
    it("should create a new admin successfully", async () => {
      const newAdmin = {
        firstName: "Test",
        lastName: "Admin",
        email: "test@admin.com",
        phoneNumber: "9999999999",
        alternateContact: "8888888888",
        whatsappNumber: "7777777777",
        gender: "Male" as const,
        addressDetails: {},
      };

      const response = await client.api.admins.$post(
        { json: newAdmin },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.firstName).toBe("Test");
      expect(data.email).toBe("test@admin.com");
      expect(data.phoneNumber).toBe("9999999999");
    });

    it("should return 400 for invalid admin data", async () => {
      const invalidAdmin = {
        gender: "Male",
        email: "test@admin.com",
        // Missing required firstName and phoneNumber
      };

      const response = await client.api.admins.$post(
        { json: invalidAdmin as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("PATCH /admins/:id", () => {
    it("should update admin successfully", async () => {
      // First create an admin
      const newAdmin = {
        firstName: "Test",
        lastName: "Admin",
        email: "test@admin.com",
        phoneNumber: "9999999999",
        alternateContact: "8888888888",
        whatsappNumber: "7777777777",
        gender: "Male" as const,
        addressDetails: {},
      };

      const createResponse = await client.api.admins.$post(
        { json: newAdmin },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdAdmin } = await createResponse.json();
      if (!createdAdmin) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      const adminId = createdAdmin.id;

      // Update the admin
      const updateData = {
        firstName: "Updated",
        lastName: "Admin",
        email: "updated@admin.com",
        addressDetails: { address: "Updated Address" },
      };

      const response = await client.api.admins[":id"].$patch(
        { param: { id: adminId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );
      if (!response.ok) {
        console.error("Failed to update admin:", response.status);
        throw new Error("Failed to update admin details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      expect(data.firstName).toBe("Updated");
      expect(data.email).toBe("updated@admin.com");
      expect(data.addressDetails).toHaveProperty("address", "Updated Address");
    });

    it("should return 500 for non-existent admin update", async () => {
      const updateData = {
        firstName: "Updated",
      };

      const response = await client.api.admins[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500);
    });
  });

  describe("POST /admins/paginate", () => {
    it("should paginate admins successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "firstName" as const,
        searchKey: "Super",
        orderBy: "firstName" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.admins.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("firstName");
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "firstName" as const,
        searchKey: "NonExistentName",
        orderBy: "firstName" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.admins.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });
  });

  describe("GET /admins", () => {
    it("should fetch all admins successfully", async () => {
      const response = await client.api.admins.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });
  });

  describe("DELETE /admins/:id", () => {
    it("should delete admin successfully", async () => {
      // First create an admin
      const newAdmin = {
        firstName: "Delete",
        lastName: "Test",
        email: "delete@test.com",
        phoneNumber: "9999999999",
        gender: "Male" as const,
        addressDetails: {},
      };

      const createResponse = await client.api.admins.$post(
        { json: newAdmin },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdAdmin } = await createResponse.json();
      if (!createdAdmin) {
        console.error("No data returned from admin creation");
        throw new Error("Admin creation failed, no data returned");
      }
      const adminId = createdAdmin.id;

      // Delete the admin
      const response = await client.api.admins[":id"].$delete(
        { param: { id: adminId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Admin deleted successfully");
    });
  });
});
