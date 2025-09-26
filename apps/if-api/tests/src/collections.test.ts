import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedCollections,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const FEATURED_COLLECTION_ID = uids.collections.featuredProperties;

const client = hc<AppType>("http://localhost:3000");

describe("Collections API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedCollections();
  });

  describe("GET /collections", () => {
    it("should fetch all collections successfully", async () => {
      const response = await client.api.collections.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from collections fetch");
        throw new Error("Collections fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
      expect(data[0]).toHaveProperty("properties");
      expect(Array.isArray(data[0].properties)).toBe(true);
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.collections.$get({});

      expect(response.status).toBe(401);
    });
  });

  describe("GET /collections/:id", () => {
    it("should fetch collection details successfully", async () => {
      const response = await client.api.collections[":id"].$get(
        { param: { id: FEATURED_COLLECTION_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from collection fetch");
        throw new Error("Collection fetch failed, no data returned");
      }
      console.log("Collection Data:", data);
      expect(data.name).toBe("Featured Properties");
      expect(data.slug).toBe("featured-properties");
      expect(data.isActive).toBe(true);
      expect(Array.isArray(data.properties)).toBe(true);
    });

    it("should return 404 for non-existent collection", async () => {
      const response = await client.api.collections[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.collections[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /collections", () => {
    it("should create a new collection successfully", async () => {
      const newCollection = {
        name: "Test Collection",
        description: "Test collection description",
        heading: "Test Heading",
        slug: "test-collection",
        weight: 5,
        isActive: true,
        metadata: {
          metaTitle: "Test Collection Meta Title",
          metaDescription: "Test meta description",
        },
      };

      const response = await client.api.collections.$post(
        { json: newCollection },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from collection creation");
        throw new Error("Collection creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.name).toBe("Test Collection");
      expect(data.description).toBe("Test collection description");
      expect(data.slug).toBe("test-collection");
      expect(data.isActive).toBe(true);
    });

    it("should return 400 for invalid collection data", async () => {
      const invalidCollection = {
        description: "Test description",
        // Missing required name field
      };

      const response = await client.api.collections.$post(
        { json: invalidCollection as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const newCollection = {
        name: "Test Collection",
        description: "Test description",
      };

      const response = await client.api.collections.$post(
        { json: newCollection },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /collections/:id", () => {
    it("should update collection successfully", async () => {
      // First create a collection
      const newCollection = {
        name: "Update Test Collection",
        description: "Original description",
        weight: 3,
        isActive: true,
      };

      const createResponse = await client.api.collections.$post(
        { json: newCollection },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCollection } = await createResponse.json();
      if (!createdCollection) {
        console.error("No data returned from collection creation");
        throw new Error("Collection creation failed, no data returned");
      }
      const collectionId = createdCollection.id;

      // Update the collection
      const updateData = {
        name: "Updated Collection Name",
        description: "Updated description",
        weight: 8,
      };

      const response = await client.api.collections[":id"].$patch(
        { param: { id: collectionId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update collection:", response.status);
        throw new Error("Failed to update collection details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from collection update");
        throw new Error("Collection update failed, no data returned");
      }
      expect(data.name).toBe("Updated Collection Name");
      expect(data.description).toBe("Updated description");
    });

    it("should return 500 for non-existent collection update", async () => {
      const updateData = {
        name: "Updated Name",
      };

      const response = await client.api.collections[":id"].$patch(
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
        name: "Updated Name",
      };

      const response = await client.api.collections[":id"].$patch(
        {
          param: { id: FEATURED_COLLECTION_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /collections/paginate", () => {
    it("should paginate collections successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "name" as const,
        searchKey: "Featured",
        orderBy: "name",
        sortorder: "desc" as const,
      };

      const response = await client.api.collections.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from collections pagination");
        throw new Error("Collections pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("name");
    });

    it("should return 401 for unauthorized access", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
      };

      const response = await client.api.collections.paginate.$post(
        { json: paginationData },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /collections/:id", () => {
    it("should delete collection successfully", async () => {
      // First create a collection
      const newCollection = {
        name: "Delete Test Collection",
        description: "To be deleted",
        weight: 2,
        isActive: true,
      };

      const createResponse = await client.api.collections.$post(
        { json: newCollection },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCollection } = await createResponse.json();
      if (!createdCollection) {
        console.error("No data returned from collection creation");
        throw new Error("Collection creation failed, no data returned");
      }
      const collectionId = createdCollection.id;

      // Delete the collection
      const response = await client.api.collections[":id"].$delete(
        { param: { id: collectionId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Collection deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.collections[":id"].$delete(
        { param: { id: FEATURED_COLLECTION_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.collections[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
