import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedCoupons, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";

describe("Coupons API", () => {
  const app = hc<AppType>("http://localhost:3000");

  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedCoupons();
  });

  describe("GET /coupons", () => {
    it("should fetch all coupons with admin auth", async () => {
      const res = await app.api.coupons.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const { data } = await res.json();
      expect(data).toBeInstanceOf(Array);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("id");
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("code");
      expect(data[0]).toHaveProperty("isActive");
    });

    it("should fail without authentication", async () => {
      const res = await app.api.coupons.$get();
      expect(res.status).toBe(401);
    });
  });

  describe("GET /coupons/validate/:coupon_code", () => {
    it("should validate active coupon code successfully", async () => {
      const res = await app.api.coupons.validate[":coupon_code"].$get({
        param: { coupon_code: "FIRST10" },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.valid).toBe(true);
    });

    it("should validate flat discount coupon", async () => {
      const res = await app.api.coupons.validate[":coupon_code"].$get({
        param: { coupon_code: "HOLIDAY500" },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.valid).toBe(true);
      expect(data.coupon).toHaveProperty("flatDiscount");
      expect(data.coupon.flatDiscount).toBe(500);
    });

    it("should fail with invalid coupon code", async () => {
      const res = await app.api.coupons.validate[":coupon_code"].$get({
        param: { coupon_code: "INVALID" },
      });

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.valid).toBe(false);
      expect(data.message).toBe("Invalid coupon code");
    });

    // it("should fail when minimum booking amount not met", async () => {
    //   const res = await app.api.coupons.validate[":coupon_code"].$get({
    //     param: {
    //       coupon_code: "FIRST10",
    //       minBookingAmount: "1000", // Less than required 5000
    //     },
    //   });

    //   expect(res.status).toBe(400);
    //   const { data } = await res.json();
    //   expect(data.valid).toBe(false);
    //   expect(data.message).toContain("Minimum booking amount is");
    // });
  });

  describe("POST /coupons/paginate", () => {
    it("should paginate coupons successfully", async () => {
      const res = await app.api.coupons.paginate.$post(
        {
          json: {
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
      const res = await app.api.coupons.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchKey: "FIRST",
            searchBy: "code",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
    });

    it("should filter by active status", async () => {
      const res = await app.api.coupons.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            isActive: true,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
      // All results should be active
      data.data.forEach((coupon: any) => {
        expect(coupon.isActive).toBe(true);
      });
    });

    it("should sort by different fields", async () => {
      const res = await app.api.coupons.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            orderBy: "name",
            orderDirection: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const res = await app.api.coupons.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /coupons/:id", () => {
    it("should fetch a coupon by ID", async () => {
      const res = await app.api.coupons[":id"].$get(
        { param: { id: uids.coupons.first10 } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("id", uids.coupons.first10);
      expect(data.data).toHaveProperty("name", "First Time Guest");
      expect(data.data).toHaveProperty("code", "FIRST10");
    });

    it("should return 404 for non-existent coupon", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const res = await app.api.coupons[":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.error).toBe("Coupon not found");
    });

    it("should fail with invalid UUID format", async () => {
      const res = await app.api.coupons[":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
      const data = await res.json();
    });

    it("should fail without authentication", async () => {
      const res = await app.api.coupons[":id"].$get({
        param: { id: uids.coupons.first10 },
      });
      expect(res.status).toBe(401);
    });
  });

  describe("POST /coupons", () => {
    it("should create a new coupon with percentage discount", async () => {
      const newCoupon = {
        id: "123e4567-e89b-12d3-a456-426614174001",
        name: "Test Percentage Coupon",
        code: "TEST20",
        discountPercentage: 20,
        minBookingAmount: 3000,
        maxDiscountAmount: 1000,
        isActive: true,
        maxUses: 50,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };

      const res = await app.api.coupons.$post(
        { json: newCoupon },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.data).toHaveProperty("id");
      expect(data.data).toHaveProperty("name", "Test Percentage Coupon");
      expect(data.data).toHaveProperty("code", "TEST20");
      expect(data.data).toHaveProperty("discountPercentage");
    });

    it("should create a new coupon with flat discount", async () => {
      const newCoupon = {
        id: "123e4567-e89b-12d3-a456-426614174002",
        name: "Test Flat Coupon",
        code: "FLAT200",
        flatDiscount: 200,
        minBookingAmount: 2000,
        maxDiscountAmount: 200,
        isActive: true,
        maxUses: 25,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };

      const res = await app.api.coupons.$post(
        { json: newCoupon },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.data).toHaveProperty("flatDiscount");
      expect(data.data).toHaveProperty("code", "FLAT200");
    });

    it("should fail without discount percentage or flat discount", async () => {
      const invalidCoupon = {
        id: "123e4567-e89b-12d3-a456-426614174003",
        name: "Invalid Coupon",
        code: "INVALID",
        minBookingAmount: 1000,
        maxDiscountAmount: 500,
        isActive: true,
        maxUses: 10,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };

      const res = await app.api.coupons.$post(
        { json: invalidCoupon as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
      const data = await res.json();
    });

    it("should fail with missing required fields", async () => {
      const incompleteCoupon = {
        name: "Incomplete Coupon",
        // Missing required fields
      };

      const res = await app.api.coupons.$post(
        { json: incompleteCoupon as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newCoupon = {
        id: "123e4567-e89b-12d3-a456-426614174004",
        name: "Test Coupon",
        code: "TEST",
        discountPercentage: 10,
        minBookingAmount: 1000,
        maxDiscountAmount: 500,
        isActive: true,
        maxUses: 10,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };

      const res = await app.api.coupons.$post({
        json: newCoupon,
      });

      expect(res.status).toBe(401);
    });
  });

  describe("PATCH /coupons/:id", () => {
    it("should update coupon fields", async () => {
      const updateData = {
        name: "Updated First Time Guest",
        maxUses: 150,
        isActive: false,
      };

      const res = await app.api.coupons[":id"].$patch(
        {
          param: { id: uids.coupons.first10 },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("name", "Updated First Time Guest");
      expect(data.data).toHaveProperty("maxUses", 150);
      expect(data.data).toHaveProperty("isActive", false);
    });

    it("should partially update with only some fields", async () => {
      const updateData = {
        isActive: false,
      };

      const res = await app.api.coupons[":id"].$patch(
        {
          param: { id: uids.coupons.holiday500 },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.data).toHaveProperty("isActive", false);
    });

    it("should fail with invalid UUID format", async () => {
      const updateData = { name: "Updated Name" };

      const res = await app.api.coupons[":id"].$patch(
        {
          param: { id: "invalid-id" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
      const data = await res.json();
    });

    it("should fail without authentication", async () => {
      const updateData = { name: "Updated Name" };

      const res = await app.api.coupons[":id"].$patch({
        param: { id: uids.coupons.first10 },
        json: updateData,
      });

      expect(res.status).toBe(401);
    });
  });

  describe("DELETE /coupons/:id", () => {
    it("should delete a coupon", async () => {
      // Create a coupon to delete
      const newCoupon = {
        id: "123e4567-e89b-12d3-a456-426614174005",
        name: "Delete Test Coupon",
        code: "DELETE",
        discountPercentage: 15,
        minBookingAmount: 2000,
        maxDiscountAmount: 500,
        isActive: true,
        maxUses: 10,
        usedCount: 0,
        createdAt: new Date().toISOString(),
      };

      const createRes = await app.api.coupons.$post(
        { json: newCoupon },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(createRes.status).toBe(201);

      const res = await app.api.coupons[":id"].$delete(
        { param: { id: newCoupon.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.message).toBe("Coupon deleted successfully");

      // Verify deletion
      const getRes = await app.api.coupons[":id"].$get(
        { param: { id: newCoupon.id } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getRes.status).toBe(404);
    });

    it("should return 404 for non-existent coupon", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174006";
      const res = await app.api.coupons[":id"].$delete(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.error).toBe("Coupon not found");
    });

    it("should fail with invalid UUID format", async () => {
      const res = await app.api.coupons[":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(res.status).toBe(400);
      const data = await res.json();
    });

    it("should fail without authentication", async () => {
      const res = await app.api.coupons[":id"].$delete({
        param: { id: uids.coupons.first10 },
      });

      expect(res.status).toBe(401);
    });
  });
});
