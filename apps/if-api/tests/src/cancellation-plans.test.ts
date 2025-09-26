import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedCancellationPlans, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
const STANDARD_PLAN_ID = uids.cancellationPlans.standard;

const client = hc<AppType>("http://localhost:3000");

describe("Cancellation Plans API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedCancellationPlans();
  });

  describe("GET /cancellation-plans", () => {
    it("should fetch all cancellation plans successfully", async () => {
      const response = await client.api["cancellation-plans"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cancellation plans fetch");
        throw new Error("Cancellation plans fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("rules");
    });

    it("should return 401 for unauthorized requests", async () => {
      const response = await client.api["cancellation-plans"].$get({});

      expect(response.status).toBe(401);
    });
  });

  describe("POST /cancellation-plans", () => {
    it("should create a new cancellation plan successfully", async () => {
      const newPlan = {
        name: "Test Plan",
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
      };

      const response = await client.api["cancellation-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cancellation plan creation");
        throw new Error("Cancellation plan creation failed, no data returned");
      }
      expect(data).toHaveProperty("id");
      expect(data.name).toBe("Test Plan");
      expect(data.rules).toHaveLength(1);
      expect(data.rules[0].percentage).toBe("100.00");
    });

    it("should return 400 for invalid plan data", async () => {
      const invalidPlan = {
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
        // Missing required name field
      };

      const response = await client.api["cancellation-plans"].$post(
        { json: invalidPlan as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const newPlan = {
        name: "Test Plan",
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
      };

      const response = await client.api["cancellation-plans"].$post(
        { json: newPlan },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("GET /cancellation-plans/:id", () => {
    it("should fetch a specific cancellation plan successfully", async () => {
      const response = await client.api["cancellation-plans"][":id"].$get(
        { param: { id: STANDARD_PLAN_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cancellation plan fetch");
        throw new Error("Cancellation plan fetch failed, no data returned");
      }
      expect(data).toHaveProperty("name");
      expect(data).toHaveProperty("rules");
      expect(Array.isArray(data.rules)).toBe(true);
    });

    it("should fetch a single cancellation plan successfully with created plan", async () => {
      const newPlan = {
        name: "Test Plan for Get",
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
      };

      const createResponse = await client.api["cancellation-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdPlan } = await createResponse.json();
      if (!createdPlan) {
        console.error("No data returned from cancellation plan creation");
        throw new Error("Cancellation plan creation failed, no data returned");
      }

      const response = await client.api["cancellation-plans"][":id"].$get(
        { param: { id: createdPlan.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cancellation plan fetch");
        throw new Error("Cancellation plan fetch failed, no data returned");
      }
      expect(data.name).toBe("Test Plan for Get");
    });

    it("should return 404 for non-existent plan", async () => {
      const response = await client.api["cancellation-plans"][":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api["cancellation-plans"][":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("PATCH /cancellation-plans/:id", () => {
    it("should update a cancellation plan successfully", async () => {
      const newPlan = {
        name: "Test Plan for Patch",
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
      };

      const createResponse = await client.api["cancellation-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdPlan } = await createResponse.json();
      if (!createdPlan) {
        console.error("No data returned from cancellation plan creation");
        throw new Error("Cancellation plan creation failed, no data returned");
      }

      const updatedPlan = {
        name: "Updated Test Plan",
        rules: [
          {
            refund: 80,
            days: 15,
            lessThan: true,
          },
        ],
      };

      const response = await client.api["cancellation-plans"][":id"].$patch(
        { param: { id: createdPlan.id }, json: updatedPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update cancellation plan:", response.status);
        throw new Error("Failed to update cancellation plan details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cancellation plan update");
        throw new Error("Cancellation plan update failed, no data returned");
      }
      expect(data.name).toBe("Updated Test Plan");
      expect(data.rules[0].percentage).toBe("80.00");
    });

    it("should return 500 for non-existent plan update", async () => {
      const updatedPlan = {
        name: "Updated Name",
      };

      const response = await client.api["cancellation-plans"][":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: updatedPlan,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500);
    });

    it("should return 401 for unauthorized access", async () => {
      const updatedPlan = {
        name: "Updated Name",
      };

      const response = await client.api["cancellation-plans"][":id"].$patch(
        {
          param: { id: STANDARD_PLAN_ID },
          json: updatedPlan,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /cancellation-plans/:id", () => {
    it("should delete a cancellation plan successfully", async () => {
      const newPlan = {
        name: "Test Plan for Delete",
        rules: [
          {
            refund: 100,
            days: 30,
            lessThan: true,
          },
        ],
      };

      const createResponse = await client.api["cancellation-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdPlan } = await createResponse.json();
      if (!createdPlan) {
        console.error("No data returned from cancellation plan creation");
        throw new Error("Cancellation plan creation failed, no data returned");
      }

      const response = await client.api["cancellation-plans"][":id"].$delete(
        { param: { id: createdPlan.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Cancellation plan deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api["cancellation-plans"][":id"].$delete(
        { param: { id: STANDARD_PLAN_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api["cancellation-plans"][":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
