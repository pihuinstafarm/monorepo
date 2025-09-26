import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedDiscountPlans, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Discount Plans API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedDiscountPlans();
  });

  describe("GET /discount-plans", () => {
    it("should fetch all discount plans successfully", async () => {
      const response = await client.api["discounts-plans"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("id");
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("discount");
      expect(data[0]).toHaveProperty("isActive");
    });

    it("should fail without authentication", async () => {
      const response = await client.api["discounts-plans"].$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /discount-plans/paginate", () => {
    it("should paginate discount plans successfully", async () => {
      const response = await client.api["discounts-plans"].paginate.$post(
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
      const response = await client.api["discounts-plans"].paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchKey: "Weekend",
            searchBy: "name",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const response = await client.api["discounts-plans"].paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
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

    it("should return attributes only when specified", async () => {
      const response = await client.api["discounts-plans"].paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            attributes: "name,isActive",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toBeInstanceOf(Array);
      if (data.length > 0) {
        expect(data[0]).toHaveProperty("id");
        expect(data[0]).toHaveProperty("name");
        expect(data[0]).toHaveProperty("isActive");
      }
    });

    it("should fail without authentication", async () => {
      const response = await client.api["discounts-plans"].paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /discount-plans/:id", () => {
    it("should fetch discount plan by ID successfully", async () => {
      const response = await client.api["discounts-plans"][":id"].$get(
        { param: { id: uids.discountPlans.weekendWarrior } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("id", uids.discountPlans.weekendWarrior);
      expect(data).toHaveProperty("name", "Weekend Warrior");
      expect(data).toHaveProperty("discount");
      expect(data.discount).toBeInstanceOf(Array);
      expect(data.discount.length).toBeGreaterThan(0);
    });

    it("should return 404 for non-existent discount plan", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api["discounts-plans"][":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Discount plan not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api["discounts-plans"][":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["discounts-plans"][":id"].$get({
        param: { id: uids.discountPlans.weekendWarrior },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /discount-plans", () => {
    it("should create a new discount plan with percentage discounts", async () => {
      const newPlan = {
        name: "Test Percentage Plan",
        discount: [
          {
            minDays: 2,
            discountPercentage: 10,
          },
          {
            minDays: 5,
            discountPercentage: 15,
          },
        ],
        isActive: true,
      };

      const response = await client.api["discounts-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("name", "Test Percentage Plan");
      expect(data).toHaveProperty("discount");
      expect(data.discount).toBeInstanceOf(Array);
      expect(data.discount.length).toBe(2);
    });

    it("should create a new discount plan with flat discounts", async () => {
      const newPlan = {
        name: "Test Flat Plan",
        discount: [
          {
            minDays: 3,
            flatDiscount: 500,
          },
        ],
        isActive: true,
      };

      const response = await client.api["discounts-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("name", "Test Flat Plan");
      expect(data.discount[0]).toHaveProperty("flatDiscount");
    });

    it("should fail with duplicate plan name", async () => {
      const duplicatePlan = {
        name: "Weekend Warrior", // Already exists in seed data
        discount: [
          {
            minDays: 2,
            discountPercentage: 10,
          },
        ],
        isActive: true,
      };

      const response = await client.api["discounts-plans"].$post(
        { json: duplicatePlan },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(409);
      const { error } = await response.json();
      expect(error).toBe("Discount plan with this name already exists");
    });

    it("should fail with missing required fields", async () => {
      const invalidPlan = {
        name: "Invalid Plan",
        // Missing discount array
      };

      const response = await client.api["discounts-plans"].$post(
        { json: invalidPlan as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newPlan = {
        name: "Test Plan",
        discount: [
          {
            minDays: 2,
            discountPercentage: 10,
          },
        ],
        isActive: true,
      };

      const response = await client.api["discounts-plans"].$post({
        json: newPlan,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /discount-plans/:id", () => {
    it("should update discount plan successfully", async () => {
      const updateData = {
        name: "Updated Weekend Warrior",
        isActive: false,
      };

      const response = await client.api["discounts-plans"][":id"].$patch(
        {
          param: { id: uids.discountPlans.weekendWarrior },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("name", "Updated Weekend Warrior");
      expect(data).toHaveProperty("isActive", false);
    });

    it("should update discount plan with new discount values", async () => {
      const updateData = {
        discount: [
          {
            minDays: 1,
            discountPercentage: 5,
          },
          {
            minDays: 4,
            flatDiscount: 1000,
          },
        ],
      };

      const response = await client.api["discounts-plans"][":id"].$patch(
        {
          param: { id: uids.discountPlans.longStay },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("discount");
      expect(data.discount).toBeInstanceOf(Array);
      expect(data.discount.length).toBe(2);
    });

    it("should return 404 for non-existent discount plan", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { name: "Updated Name" };

      const response = await client.api["discounts-plans"][":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Discount plan not found");
    });

    it("should fail with invalid UUID format", async () => {
      const updateData = { name: "Updated Name" };

      const response = await client.api["discounts-plans"][":id"].$patch(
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

      const response = await client.api["discounts-plans"][":id"].$patch({
        param: { id: uids.discountPlans.weekendWarrior },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /discount-plans/:id", () => {
    it("should delete discount plan successfully", async () => {
      // First create a plan to delete
      const newPlan = {
        name: "Plan to Delete",
        discount: [
          {
            minDays: 2,
            discountPercentage: 10,
          },
        ],
        isActive: true,
      };

      const createResponse = await client.api["discounts-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: createdPlan } = await createResponse.json();
      const planId = createdPlan.id;

      const response = await client.api["discounts-plans"][":id"].$delete(
        { param: { id: planId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, message } = await response.json();
      expect(success).toBe(true);
      expect(message).toBe("Discount plan deleted successfully");

      // Verify deletion
      const getResponse = await client.api["discounts-plans"][":id"].$get(
        { param: { id: planId } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getResponse.status).toBe(404);
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api["discounts-plans"][":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["discounts-plans"][":id"].$delete({
        param: { id: uids.discountPlans.weekendWarrior },
      });

      expect(response.status).toBe(401);
    });
  });
});
