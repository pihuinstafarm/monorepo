import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedReviews,
  seedCustomers,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  seedBookings,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Reviews API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedCustomers();
    await seedBookings();
    await seedReviews();
  });

  describe("GET /reviews", () => {
    it("should fetch all reviews successfully", async () => {
      const response = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews.$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /reviews/paginate", () => {
    it("should paginate reviews successfully", async () => {
      const response = await client.api.reviews.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should search reviews by property name", async () => {
      const response = await client.api.reviews.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchBy: "propertyName",
            searchKey: "Sunset",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should search reviews by rating", async () => {
      const response = await client.api.reviews.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchBy: "rating",
            searchKey: "5",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should handle pagination and ordering", async () => {
      const response = await client.api.reviews.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 5,
            orderBy: "rating",
            orderDirection: "desc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
    });

    it("should filter by property ID", async () => {
      const response = await client.api.reviews.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            propertyId: uids.properties.sunsetVilla,
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews.paginate.$post({
        json: { pageNumber: 1, perPage: 10 },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("GET /reviews/:id", () => {
    it("should fetch review by ID successfully", async () => {
      // First get a review from the list
      const listResponse = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: reviews } = await listResponse.json();

      if (reviews.length > 0) {
        const reviewId = reviews[0].id;

        const response = await client.api.reviews[":id"].$get(
          { param: { id: reviewId } },
          { headers: { authorization: TEST_TOKEN } }
        );

        expect(response.status).toBe(200);
        const { success, data } = await response.json();
        expect(success).toBe(true);
        expect(data).toHaveProperty("id", reviewId);
        expect(data).toHaveProperty("rating");
        expect(data).toHaveProperty("propertyName");
      }
    });

    it("should return 404 for non-existent review", async () => {
      const response = await client.api.reviews[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Review not found");
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews[":id"].$get({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("GET /reviews/property/:propertyId", () => {
    it("should fetch reviews for a property successfully", async () => {
      const response = await client.api.reviews.property[":propertyId"].$get({
        param: { propertyId: uids.properties.sunsetVilla },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api.reviews.property[":propertyId"].$get({
        param: { propertyId: uids.properties.sunsetVilla },
      });
      expect(response.status).toBe(200);
    });
  });

  describe("PATCH /reviews/:id", () => {
    it("should update review successfully", async () => {
      // First get a review from the list
      const listResponse = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: reviews } = await listResponse.json();

      if (reviews.length > 0) {
        const reviewId = reviews[0].id;
        const updateData = {
          rating: 4,
          comment: "Updated review comment",
        };

        const response = await client.api.reviews[":id"].$patch(
          {
            param: { id: reviewId },
            json: updateData,
          },
          { headers: { authorization: TEST_TOKEN } }
        );

        expect(response.status).toBe(200);
        const { success, data } = await response.json();
        expect(success).toBe(true);
        expect(data).toHaveProperty("rating", updateData.rating);
        expect(data).toHaveProperty("comment", updateData.comment);
      }
    });

    it("should return 404 for non-existent review", async () => {
      const response = await client.api.reviews[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: { rating: 3 },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(404);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews[":id"].$patch({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
        json: { rating: 3 },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /reviews/:id", () => {
    it("should delete review successfully", async () => {
      // First get a review from the list
      const listResponse = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: reviews } = await listResponse.json();

      if (reviews.length > 0) {
        const reviewId = reviews[0].id;

        const deleteResponse = await client.api.reviews[":id"].$delete(
          { param: { id: reviewId } },
          { headers: { authorization: TEST_TOKEN } }
        );

        expect(deleteResponse.status).toBe(200);
        const { success, message } = await deleteResponse.json();
        expect(success).toBe(true);
        expect(message).toBe("Review deleted successfully");

        // Verify deletion
        const getResponse = await client.api.reviews[":id"].$get(
          { param: { id: reviewId } },
          { headers: { authorization: TEST_TOKEN } }
        );
        expect(getResponse.status).toBe(404);
      }
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews[":id"].$delete({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /reviews/:id/verify", () => {
    it("should verify review successfully", async () => {
      // First get a review from the list
      const listResponse = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: reviews } = await listResponse.json();

      if (reviews.length > 0) {
        const reviewId = reviews[0].id;

        const response = await client.api.reviews[":id"].verify.$patch(
          {
            param: { id: reviewId },
            json: { isVerified: true },
          },
          { headers: { authorization: TEST_TOKEN } }
        );

        expect(response.status).toBe(200);
        const { success, data } = await response.json();
        expect(success).toBe(true);
        expect(data).toHaveProperty("isVerified", true);
      }
    });

    it("should unverify review successfully", async () => {
      // First get a review from the list
      const listResponse = await client.api.reviews.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: reviews } = await listResponse.json();

      if (reviews.length > 0) {
        const reviewId = reviews[0].id;

        const response = await client.api.reviews[":id"].verify.$patch(
          {
            param: { id: reviewId },
            json: { isVerified: false },
          },
          { headers: { authorization: TEST_TOKEN } }
        );

        expect(response.status).toBe(200);
        const { success, data } = await response.json();
        expect(success).toBe(true);
        expect(data).toHaveProperty("isVerified", false);
      }
    });

    it("should return 404 for non-existent review", async () => {
      const response = await client.api.reviews[":id"].verify.$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: { isVerified: true },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(404);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.reviews[":id"].verify.$patch({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
        json: { isVerified: true },
      });
      expect(response.status).toBe(401);
    });
  });
});
