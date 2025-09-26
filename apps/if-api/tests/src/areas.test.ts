import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedLocations, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const LONAVALA_AREA_ID = uids.locations.areas.lonavala;
const PUNE_CITY_ID = uids.locations.cities.pune;

const client = hc<AppType>("http://localhost:3000");

describe("Areas API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedLocations();
  });

  describe("GET /areas", () => {
    it("should fetch all areas successfully", async () => {
      const response = await client.api.areas.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from areas fetch");
        throw new Error("Areas fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("area");
      expect(data[0]).toHaveProperty("cityId");
    });
  });

  describe("GET /areas/:id", () => {
    it("should fetch area details successfully", async () => {
      const response = await client.api.areas[":id"].$get(
        { param: { id: LONAVALA_AREA_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from area fetch");
        throw new Error("Area fetch failed, no data returned");
      }
      console.log("Area Data:", data);
      expect(data.area).toBe("Lonavala");
      expect(data.slug).toBe("maharashtra-pune-lonavala");
      expect(data.cityId).toBe(PUNE_CITY_ID);
    });

    it("should return 404 for non-existent area", async () => {
      const response = await client.api.areas[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.areas[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /areas", () => {
    it("should create a new area successfully", async () => {
      const newArea = {
        area: "Test Area",
        weight: 5,
        city_id: PUNE_CITY_ID,
        slug: "test-area-slug",
      };

      const response = await client.api.areas.$post(
        { json: newArea },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from area creation");
        throw new Error("Area creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.area).toBe("Test Area");
      expect(data.slug).toBe("test-area-slug");
      expect(data.cityId).toBe(PUNE_CITY_ID);
    });

    it("should return 400 for invalid area data", async () => {
      const invalidArea = {
        weight: 5,
        // Missing required name and city_id
      };

      const response = await client.api.areas.$post(
        { json: invalidArea as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const newArea = {
        area: "Test Area",
        weight: 5,
        city_id: PUNE_CITY_ID,
        slug: "test-area-slug",
      };

      const response = await client.api.areas.$post(
        { json: newArea },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /areas/:id", () => {
    it("should update area successfully", async () => {
      // First create an area
      const newArea = {
        area: "Update Test Area",
        weight: 3,
        city_id: PUNE_CITY_ID,
        slug: "update-test-area",
      };

      const createResponse = await client.api.areas.$post(
        { json: newArea },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdArea } = await createResponse.json();
      if (!createdArea) {
        console.error("No data returned from area creation");
        throw new Error("Area creation failed, no data returned");
      }
      const areaId = createdArea.id;

      // Update the area
      const updateData = {
        area: "Updated Area Name",
        weight: 8,
      };

      const response = await client.api.areas[":id"].$patch(
        { param: { id: areaId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update area:", response.status);
        throw new Error("Failed to update area details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from area update");
        throw new Error("Area update failed, no data returned");
      }
      expect(data.area).toBe("Updated Area Name");
    });

    it("should return 500 for non-existent area update", async () => {
      const updateData = {
        area: "Updated Name",
      };

      const response = await client.api.areas[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(500);
    });

    it("should return 401 for unauthorized access", async () => {
      const updateData = {
        area: "Updated Name",
      };

      const response = await client.api.areas[":id"].$patch(
        {
          param: { id: LONAVALA_AREA_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /areas/paginate", () => {
    it("should paginate areas successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name",
        searchKey: "Lonavala",
        orderBy: "name",
        sortorder: "desc" as const,
      };

      const response = await client.api.areas.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from areas pagination");
        throw new Error("Areas pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("area");
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name",
        searchKey: "NonExistentArea",
        orderBy: "name",
        sortorder: "desc" as const,
      };

      const response = await client.api.areas.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from areas pagination");
        throw new Error("Areas pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });
  });

  describe("DELETE /areas/:id", () => {
    it("should delete area successfully", async () => {
      // First create an area
      const newArea = {
        area: "Delete Test Area",
        weight: 2,
        city_id: PUNE_CITY_ID,
        slug: "delete-test-area",
      };

      const createResponse = await client.api.areas.$post(
        { json: newArea },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdArea } = await createResponse.json();
      if (!createdArea) {
        console.error("No data returned from area creation");
        throw new Error("Area creation failed, no data returned");
      }
      const areaId = createdArea.id;

      // Delete the area
      const response = await client.api.areas[":id"].$delete(
        { param: { id: areaId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Area deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.areas[":id"].$delete(
        { param: { id: LONAVALA_AREA_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.areas[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
