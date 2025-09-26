import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedAmenities,
  seedActivities,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const WIFI_AMENITY_ID = uids.amenities.wifi;
const SWIMMING_ACTIVITY_ID = uids.activities.swimming;

const client = hc<AppType>("http://localhost:3000");

describe("Amenities API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedAmenities();
    await seedActivities();
  });

  describe("GET /amenities", () => {
    it("should fetch all amenities successfully", async () => {
      const response = await client.api.amenities.$get(
        {
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenities fetch");
        throw new Error("Amenities fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("icon");
    });

    it("should fetch all activities successfully", async () => {
      const response = await client.api.amenities.$get(
        { query: { type: "activities" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from activities fetch");
        throw new Error("Activities fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("icon");
    });
  });

  describe("GET /amenities/:id", () => {
    it("should fetch amenity details successfully", async () => {
      const response = await client.api.amenities[":id"].$get(
        {
          param: { id: WIFI_AMENITY_ID },
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenity fetch");
        throw new Error("Amenity fetch failed, no data returned");
      }
      console.log("Amenity Data:", data);
      expect(data.name).toBe("WiFi");
      expect(data.icon).toBe("📶");
      expect(data.isPaid).toBe(false);
      expect(data.isUSP).toBe(true);
    });

    it("should fetch activity details successfully", async () => {
      const response = await client.api.amenities[":id"].$get(
        {
          param: { id: SWIMMING_ACTIVITY_ID },
          query: { type: "activities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from activity fetch");
        throw new Error("Activity fetch failed, no data returned");
      }
      console.log("Activity Data:", data);
      expect(data.name).toBe("Swimming");
      expect(data.icon).toBe("🏊‍♂️");
      expect(data.isPaid).toBe(false);
      expect(data.isUSP).toBe(true);
    });

    it("should return 404 for non-existent amenity", async () => {
      const response = await client.api.amenities[":id"].$get(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.amenities[":id"].$get(
        {
          param: { id: "invalid-uuid" },
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /amenities", () => {
    it("should create a new amenity successfully", async () => {
      const newAmenity = {
        name: "Swimming Pool",
        icon: "🏊",
        type: "amenities" as const,
      };

      const response = await client.api.amenities.$post(
        { json: newAmenity },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenity creation");
        throw new Error("Amenity creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.name).toBe("Swimming Pool");
      expect(data.icon).toBe("🏊");
    });

    it("should create a new activity successfully", async () => {
      const newActivity = {
        name: "Tennis",
        icon: "🎾",
        type: "activities" as const,
      };

      const response = await client.api.amenities.$post(
        { json: newActivity },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from activity creation");
        throw new Error("Activity creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.name).toBe("Tennis");
      expect(data.icon).toBe("🎾");
    });

    it("should return 400 for invalid amenity data", async () => {
      const invalidAmenity = {
        icon: "🎾",
        // Missing required name field
      };

      const response = await client.api.amenities.$post(
        { json: invalidAmenity as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const newAmenity = {
        name: "Swimming Pool",
        icon: "🏊",
        type: "amenities" as const,
      };

      const response = await client.api.amenities.$post(
        { json: newAmenity },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /amenities/:id", () => {
    it("should update amenity successfully", async () => {
      // First create an amenity
      const newAmenity = {
        name: "Test Pool",
        icon: "🏊",
        type: "amenities" as const,
      };

      const createResponse = await client.api.amenities.$post(
        { json: newAmenity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdAmenity } = await createResponse.json();
      if (!createdAmenity) {
        console.error("No data returned from amenity creation");
        throw new Error("Amenity creation failed, no data returned");
      }
      const amenityId = createdAmenity.id;

      // Update the amenity
      const updateData = {
        name: "Updated Swimming Pool",
        icon: "🏊‍♂️",
      };

      const response = await client.api.amenities[":id"].$patch(
        { param: { id: amenityId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update amenity:", response.status);
        throw new Error("Failed to update amenity details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenity update");
        throw new Error("Amenity update failed, no data returned");
      }
      expect(data.name).toBe("Updated Swimming Pool");
      expect(data.icon).toBe("🏊‍♂️");
    });

    it("should update activity successfully", async () => {
      // First create an activity
      const newActivity = {
        name: "Test Basketball",
        icon: "🏀",
        type: "activities" as const,
      };

      const createResponse = await client.api.amenities.$post(
        { json: newActivity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdActivity } = await createResponse.json();
      if (!createdActivity) {
        console.error("No data returned from activity creation");
        throw new Error("Activity creation failed, no data returned");
      }
      const activityId = createdActivity.id;

      // Update the activity
      const updateData = {
        name: "Updated Basketball Court",
        icon: "⛹️‍♂️",
        type: "activities" as const,
      };

      const response = await client.api.amenities[":id"].$patch(
        { param: { id: activityId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update activity:", response.status);
        throw new Error("Failed to update activity details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from activity update");
        throw new Error("Activity update failed, no data returned");
      }
      expect(data.name).toBe("Updated Basketball Court");
      expect(data.icon).toBe("⛹️‍♂️");
    });

    it("should return 500 for non-existent amenity update", async () => {
      const updateData = {
        name: "Updated Name",
      };

      const response = await client.api.amenities[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500);
    });

    it("should return 400 for invalid update data", async () => {
      const updateData = {}; // Empty object should fail validation

      const response = await client.api.amenities[":id"].$patch(
        {
          param: { id: WIFI_AMENITY_ID },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const updateData = {
        name: "Updated Name",
      };

      const response = await client.api.amenities[":id"].$patch(
        {
          param: { id: WIFI_AMENITY_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /amenities/paginate", () => {
    it("should paginate amenities successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name",
        searchKey: "WiFi",
        orderBy: "name" as const,
        sortorder: "desc" as const,
        type: "amenities" as const,
      };

      const response = await client.api.amenities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenities pagination");
        throw new Error("Amenities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
    });

    it("should paginate activities successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name",
        searchKey: "Swimming",
        orderBy: "name" as const,
        sortorder: "asc" as const,
        type: "activities" as const,
      };

      const response = await client.api.amenities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from activities pagination");
        throw new Error("Activities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name",
        searchKey: "NonExistentAmenity",
        orderBy: "name" as const,
        sortorder: "desc" as const,
        type: "amenities" as const,
      };

      const response = await client.api.amenities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from amenities pagination");
        throw new Error("Amenities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });
  });

  describe("DELETE /amenities/:id", () => {
    it("should delete amenity successfully", async () => {
      // First create an amenity
      const newAmenity = {
        name: "Delete Test",
        icon: "🗑️",
        type: "amenities" as const,
      };

      const createResponse = await client.api.amenities.$post(
        { json: newAmenity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdAmenity } = await createResponse.json();
      if (!createdAmenity) {
        console.error("No data returned from amenity creation");
        throw new Error("Amenity creation failed, no data returned");
      }
      const amenityId = createdAmenity.id;

      // Delete the amenity
      const response = await client.api.amenities[":id"].$delete(
        {
          param: { id: amenityId },
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Amenity deleted successfully");
    });

    it("should delete activity successfully", async () => {
      // First create an activity
      const newActivity = {
        name: "Delete Test Activity",
        icon: "🗑️",
        type: "activities" as const,
      };

      const createResponse = await client.api.amenities.$post(
        { json: newActivity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdActivity } = await createResponse.json();
      if (!createdActivity) {
        console.error("No data returned from activity creation");
        throw new Error("Activity creation failed, no data returned");
      }
      const activityId = createdActivity.id;

      // Delete the activity
      const response = await client.api.amenities[":id"].$delete(
        {
          param: { id: activityId },
          query: { type: "activities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Amenity deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.amenities[":id"].$delete(
        {
          param: { id: WIFI_AMENITY_ID },
          query: { type: "amenities" },
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.amenities[":id"].$delete(
        {
          param: { id: "invalid-uuid" },
          query: { type: "amenities" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
