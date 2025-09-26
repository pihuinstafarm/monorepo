import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedRatePlans, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";

const client = hc<AppType>("http://localhost:3000");

describe("Rate Plans API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedRatePlans();
  });

  describe("GET /rate-plans", () => {
    it("should fetch all rate plans successfully", async () => {
      const response = await client.api["rate-plans"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("id");
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("baseRate");
      expect(data[0]).toHaveProperty("currency");
      expect(data[0]).toHaveProperty("isActive");
    });

    it("should fail without authentication", async () => {
      const response = await client.api["rate-plans"].$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /rate-plans/paginate", () => {
    it("should paginate rate plans successfully", async () => {
      const response = await client.api["rate-plans"].paginate.$post(
        {
          json: {
            page: 1,
            limit: 10,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should filter by search term", async () => {
      const response = await client.api["rate-plans"].paginate.$post(
        {
          json: {
            page: 1,
            limit: 10,
            search: "Standard",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const response = await client.api["rate-plans"].paginate.$post(
        {
          json: {
            page: 1,
            limit: 10,
            orderBy: "name",
            sortorder: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should handle custom pagination parameters", async () => {
      const response = await client.api["rate-plans"].paginate.$post(
        {
          json: {
            page: 2,
            limit: 5,
            orderBy: "baseRate",
            sortorder: "desc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["rate-plans"].paginate.$post({
        json: {
          page: 1,
          limit: 10,
        },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /rate-plans/:id", () => {
    it("should fetch rate plan by ID successfully", async () => {
      const response = await client.api["rate-plans"][":id"].$get(
        { param: { id: uids.ratePlans.standardRate } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("id", uids.ratePlans.standardRate);
      expect(data).toHaveProperty("name");
      expect(data).toHaveProperty("baseRate");
      expect(data).toHaveProperty("currency");
      expect(data).toHaveProperty("isActive");
    });

    it("should return 404 for non-existent rate plan", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api["rate-plans"][":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Rate plan not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api["rate-plans"][":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["rate-plans"][":id"].$get({
        param: { id: uids.ratePlans.standardRate },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /rate-plans", () => {
    it("should create a new rate plan successfully", async () => {
      const newPlan = {
        name: "Test Premium Plan",
        description: "Premium pricing for special events",
        baseRate: 250,
        weekendRate: 350,
        seasonalRate: 300,
        currency: "INR",
        validFrom: "2024-01-01",
        validTo: "2024-12-31",
        isActive: true,
      };

      const response = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("name", "Test Premium Plan");
      expect(data).toHaveProperty("baseRate", 250);
      expect(data).toHaveProperty("weekendRate", 350);
      expect(data).toHaveProperty("currency", "INR");
      expect(data).toHaveProperty("isActive", true);
    });

    it("should create a rate plan with minimum required fields", async () => {
      const newPlan = {
        name: "Basic Plan",
        baseRate: 100,
      };

      const response = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("name", "Basic Plan");
      expect(data).toHaveProperty("baseRate", 100);
      expect(data).toHaveProperty("currency", "INR"); // default value
      expect(data).toHaveProperty("isActive", true); // default value
    });

    it("should fail with missing required fields", async () => {
      const invalidPlan = {
        description: "Missing name and baseRate",
      };

      const response = await client.api["rate-plans"].$post(
        { json: invalidPlan as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail with negative base rate", async () => {
      const invalidPlan = {
        name: "Invalid Plan",
        baseRate: -50,
      };

      const response = await client.api["rate-plans"].$post(
        { json: invalidPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail with empty name", async () => {
      const invalidPlan = {
        name: "",
        baseRate: 100,
      };

      const response = await client.api["rate-plans"].$post(
        { json: invalidPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newPlan = {
        name: "Test Plan",
        baseRate: 100,
      };

      const response = await client.api["rate-plans"].$post({
        json: newPlan,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /rate-plans/:id", () => {
    it("should update rate plan successfully", async () => {
      const updateData = {
        name: "Updated Standard Plan",
        baseRate: 150,
        weekendRate: 200,
        isActive: false,
      };

      const response = await client.api["rate-plans"][":id"].$patch(
        {
          param: { id: uids.ratePlans.standardRate },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("name", "Updated Standard Plan");
      expect(data).toHaveProperty("baseRate", 150);
      expect(data).toHaveProperty("weekendRate", 200);
      expect(data).toHaveProperty("isActive", false);
    });

    it("should update single field", async () => {
      const updateData = {
        description: "Updated description only",
      };

      const response = await client.api["rate-plans"][":id"].$patch(
        {
          param: { id: uids.ratePlans.premiumRate },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("description", "Updated description only");
    });

    it("should return 404 for non-existent rate plan", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { name: "Updated Name" };

      const response = await client.api["rate-plans"][":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Rate plan not found");
    });

    it("should fail with empty update data", async () => {
      const response = await client.api["rate-plans"][":id"].$patch(
        {
          param: { id: uids.ratePlans.standardRate },
          json: {},
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail with invalid UUID format", async () => {
      const updateData = { name: "Updated Name" };

      const response = await client.api["rate-plans"][":id"].$patch(
        {
          param: { id: "invalid-id" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const updateData = { name: "Updated Name" };

      const response = await client.api["rate-plans"][":id"].$patch({
        param: { id: uids.ratePlans.standardRate },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /rate-plans/:id", () => {
    it("should delete rate plan successfully", async () => {
      // First create a plan to delete
      const newPlan = {
        name: "Plan to Delete",
        baseRate: 100,
      };

      const createResponse = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdPlan } = await createResponse.json();
      const planId = createdPlan.id;

      const response = await client.api["rate-plans"][":id"].$delete(
        { param: { id: planId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { message, deletedBy } = await response.json();
      expect(message).toBe("Rate plan deleted successfully");
      expect(deletedBy).toBeDefined();

      // Verify deletion
      const getResponse = await client.api["rate-plans"][":id"].$get(
        { param: { id: planId } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getResponse.status).toBe(404);
    });

    it("should return 404 for non-existent rate plan", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174001";

      const response = await client.api["rate-plans"][":id"].$delete(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );
      console.log("Response status:", response.status);
      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Rate plan not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api["rate-plans"][":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["rate-plans"][":id"].$delete({
        param: { id: uids.ratePlans.standardRate },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("Validation Edge Cases", () => {
    it("should handle valid date strings", async () => {
      const newPlan = {
        name: "Date Test Plan",
        baseRate: 100,
        validFrom: "2024-01-01",
        validTo: "2024-12-31",
      };

      const response = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("validFrom");
      expect(data).toHaveProperty("validTo");
    });

    it("should handle optional fields correctly", async () => {
      const newPlan = {
        name: "Optional Fields Test",
        baseRate: 100,
        weekendRate: 150,
        seasonalRate: 125,
        description: "Test description",
      };

      const response = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("weekendRate", 150);
      expect(data).toHaveProperty("seasonalRate", 125);
      expect(data).toHaveProperty("description", "Test description");
    });

    it("should handle currency validation", async () => {
      const newPlan = {
        name: "Currency Test",
        baseRate: 100,
        currency: "USD",
      };

      const response = await client.api["rate-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("currency", "USD");
    });
  });
});
