import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedOwners,
  seedProperties,
  seedLocations,
  seedPropertyTypes,
  seedUsers,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Owners API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedUsers();
    await seedProperties();
    await seedOwners();
  });

  describe("GET /owners", () => {
    it("should fetch all owners successfully", async () => {
      const response = await client.api.owners.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.owners.$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /owners/paginate", () => {
    it("should paginate owners successfully", async () => {
      const response = await client.api.owners.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should filter by search key", async () => {
      const response = await client.api.owners.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchKey: "John",
            searchBy: "firstName",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const response = await client.api.owners.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            orderBy: "firstName",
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
      const response = await client.api.owners.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /owners/:id", () => {
    it("should fetch owner by ID successfully", async () => {
      const response = await client.api.owners[":id"].$get(
        { param: { id: uids.users.john } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("id", uids.users.john);
      expect(data).toHaveProperty("firstName");
    });

    it("should return 404 for non-existent owner", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.owners[":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Owner not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.owners[":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.owners[":id"].$get({
        param: { id: uids.users.john },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /owners", () => {
    it("should create a new owner successfully", async () => {
      const newOwner = {
        firstName: "Test",
        lastName: "Owner",
        email: "test@owner.com",
        mobileNumber: "9999999999",
        whatsappNumber: "9999999999",
        gender: "Male",
        alternatContact: "8888888888",
        addressDetails: {},
        bankDetails: {},
      };

      const response = await client.api.owners.$post(
        { json: newOwner },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("firstName", "Test");
      expect(data).toHaveProperty("mobileNumber", "9999999999");
    });

    it("should fail with missing required fields", async () => {
      const incompleteOwner = {
        firstName: "Test",
        // Missing required fields
      };

      const response = await client.api.owners.$post(
        { json: incompleteOwner as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newOwner = {
        firstName: "Test",
        lastName: "Owner",
        email: "test@owner.com",
        mobileNumber: "9999999999",
        gender: "Male",
      };

      const response = await client.api.owners.$post({
        json: newOwner,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("POST /owners/fromcsv", () => {
    it("should process CSV data successfully", async () => {
      const csvData = {
        owners: [
          {
            firstName: "CSV",
            lastName: "Owner1",
            email: "csv1@owner.com",
            mobileNumber: "1111111111",
            whatsappNumber: "1111111111",
            gender: "Male",
          },
          {
            firstName: "CSV",
            lastName: "Owner2",
            email: "csv2@owner.com",
            mobileNumber: "2222222222",
            whatsappNumber: "2222222222",
            gender: "Female",
          },
        ],
      };

      const response = await client.api.owners.fromcsv.$post(
        { json: csvData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, message, data } = await response.json();
      expect(success).toBe(true);
      expect(message).toContain("Successfully processed");
      expect(data).toBeInstanceOf(Array);
      expect(data).toHaveLength(2);
    });

    it("should handle duplicate mobile numbers by updating existing owners", async () => {
      const csvData = {
        owners: [
          {
            firstName: "Updated",
            lastName: "John",
            email: "updated.john@owner.com",
            mobileNumber: "9876543210", // Assuming this exists in seed data
            whatsappNumber: "9876543210",
            gender: "Male",
          },
        ],
      };

      const response = await client.api.owners.fromcsv.$post(
        { json: csvData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, message } = await response.json();
      expect(success).toBe(true);
      expect(message).toContain("Successfully processed");
    });

    it("should fail with invalid CSV format", async () => {
      const invalidData = {
        invalidKey: "invalid data",
      };

      const response = await client.api.owners.fromcsv.$post(
        { json: invalidData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
      const { error } = await response.json();
      expect(error).toBe("Invalid CSV data format");
    });

    it("should fail without authentication", async () => {
      const csvData = {
        owners: [
          {
            firstName: "CSV",
            lastName: "Owner",
            email: "csv@owner.com",
            mobileNumber: "1111111111",
            gender: "Male",
          },
        ],
      };

      const response = await client.api.owners.fromcsv.$post({
        json: csvData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /owners/:id", () => {
    it("should update owner successfully", async () => {
      const updateData = {
        firstName: "Updated",
        lastName: "Owner",
        email: "updated@owner.com",
      };

      const response = await client.api.owners[":id"].$patch(
        {
          param: { id: uids.users.john },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("firstName", "Updated");
      expect(data).toHaveProperty("email", "updated@owner.com");
    });

    it("should return 404 for non-existent owner", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { firstName: "Updated" };

      const response = await client.api.owners[":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Owner not found");
    });

    it("should fail without authentication", async () => {
      const updateData = { firstName: "Updated" };

      const response = await client.api.owners[":id"].$patch({
        param: { id: uids.users.john },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /owners/:id", () => {
    it("should delete owner successfully", async () => {
      const response = await client.api.owners[":id"].$delete(
        { param: { id: uids.users.jane } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, message } = await response.json();
      expect(success).toBe(true);
      expect(message).toBe("Owner deleted successfully");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.owners[":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.owners[":id"].$delete({
        param: { id: uids.users.john },
      });

      expect(response.status).toBe(401);
    });
  });
});
