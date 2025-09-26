import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedLocations, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const MUMBAI_CITY_ID = uids.locations.cities.mumbai;
const MAHARASHTRA_STATE_ID = uids.locations.states.maharashtra;

const client = hc<AppType>("http://localhost:3000");

describe("Cities API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedLocations();
  });

  describe("GET /cities", () => {
    it("should fetch all cities successfully", async () => {
      const response = await client.api.cities.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cities fetch");
        throw new Error("Cities fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("cities");
      expect(data[0]).toHaveProperty("states");
      expect(data[0].cities).toHaveProperty("city");
      expect(data[0].cities).toHaveProperty("stateId");
    });
  });

  describe("GET /cities/:id", () => {
    it("should fetch city details successfully", async () => {
      const response = await client.api.cities[":id"].$get(
        { param: { id: MUMBAI_CITY_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from city fetch");
        throw new Error("City fetch failed, no data returned");
      }
      console.log("City Data:", data);
      expect(data.cities.city).toBe("Mumbai");
      expect(data.cities.slug).toBe("mumbai");
      expect(data.cities.stateId).toBe(MAHARASHTRA_STATE_ID);
      expect(data.states.state).toBe("Maharashtra");
    });

    it("should return 404 for non-existent city", async () => {
      const response = await client.api.cities[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.cities[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /cities", () => {
    it("should create a new city successfully", async () => {
      const newCity = {
        city: "Test City",
        weight: 5,
        featured: true,
        stateId: MAHARASHTRA_STATE_ID,
        slug: "test-city",
      };

      const response = await client.api.cities.$post(
        { json: newCity },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from city creation");
        throw new Error("City creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.city).toBe("Test City");
      expect(data.slug).toBe("test-city");
      expect(data.stateId).toBe(MAHARASHTRA_STATE_ID);
      expect(data.featured).toBe(true);
    });

    it("should return 400 for invalid city data", async () => {
      const invalidCity = {
        weight: 5,
        featured: true,
        // Missing required city name and stateId
      };

      const response = await client.api.cities.$post(
        { json: invalidCity as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 409 for duplicate city name in same state", async () => {
      const duplicateCity = {
        city: "Mumbai", // Already exists in Maharashtra
        weight: 5,
        stateId: MAHARASHTRA_STATE_ID,
        slug: "mumbai-duplicate",
      };

      const response = await client.api.cities.$post(
        { json: duplicateCity },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(409);
    });

    it("should return 401 for unauthorized access", async () => {
      const newCity = {
        city: "Test City",
        weight: 5,
        stateId: MAHARASHTRA_STATE_ID,
        slug: "test-city",
      };

      const response = await client.api.cities.$post(
        { json: newCity },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /cities/:id", () => {
    it("should update city successfully", async () => {
      // First create a city
      const newCity = {
        city: "Update Test City",
        weight: 3,
        featured: false,
        stateId: MAHARASHTRA_STATE_ID,
        slug: "update-test-city",
      };

      const createResponse = await client.api.cities.$post(
        { json: newCity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCity } = await createResponse.json();
      if (!createdCity) {
        console.error("No data returned from city creation");
        throw new Error("City creation failed, no data returned");
      }
      const cityId = createdCity.id;

      // Update the city
      const updateData = {
        city: "Updated City Name",
        weight: 8,
        featured: true,
      };

      const response = await client.api.cities[":id"].$patch(
        { param: { id: cityId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update city:", response.status);
        throw new Error("Failed to update city details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from city update");
        throw new Error("City update failed, no data returned");
      }
      expect(data.city).toBe("Updated City Name");
      expect(data.featured).toBe(true);
    });

    it("should return 404 for non-existent city update", async () => {
      const updateData = {
        city: "Updated Name",
      };

      const response = await client.api.cities[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440001" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 for unauthorized access", async () => {
      const updateData = {
        city: "Updated Name",
      };

      const response = await client.api.cities[":id"].$patch(
        {
          param: { id: MUMBAI_CITY_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /cities/paginate", () => {
    it("should paginate cities successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "city",
        searchKey: "Mumbai",
        orderBy: "city",
        sortorder: "desc" as const,
      };

      const response = await client.api.cities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cities pagination");
        throw new Error("Cities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("cities");
    });

    it("should filter cities by state successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchByStateId: MAHARASHTRA_STATE_ID,
        orderBy: "city",
        sortorder: "asc" as const,
      };

      const response = await client.api.cities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cities pagination");
        throw new Error("Cities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      // All cities should be from Maharashtra
      data.forEach((item: any) => {
        expect(item.cities.stateId).toBe(MAHARASHTRA_STATE_ID);
      });
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "city",
        searchKey: "NonExistentCity",
        orderBy: "city",
        sortorder: "desc" as const,
      };

      const response = await client.api.cities.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from cities pagination");
        throw new Error("Cities pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });
  });

  describe("DELETE /cities/:id", () => {
    it("should delete city successfully", async () => {
      // First create a city
      const newCity = {
        city: "Delete Test City",
        weight: 2,
        featured: false,
        stateId: MAHARASHTRA_STATE_ID,
        slug: "delete-test-city",
      };

      const createResponse = await client.api.cities.$post(
        { json: newCity },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCity } = await createResponse.json();
      if (!createdCity) {
        console.error("No data returned from city creation");
        throw new Error("City creation failed, no data returned");
      }
      const cityId = createdCity.id;

      // Delete the city
      const response = await client.api.cities[":id"].$delete(
        { param: { id: cityId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("City deleted successfully");
    });

    it("should return 404 for non-existent city deletion", async () => {
      const response = await client.api.cities[":id"].$delete(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    // it("should return 400 for city in use", async () => {
    //   // Try to delete Mumbai which likely has areas/properties
    //   const response = await client.api.cities[":id"].$delete(
    //     { param: { id: MUMBAI_CITY_ID } },
    //     { headers: { authorization: TEST_TOKEN } }
    //   );

    //   // Should fail because city is in use by areas/properties
    //   expect(response.status).toBe(400);
    // });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.cities[":id"].$delete(
        { param: { id: MUMBAI_CITY_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.cities[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
