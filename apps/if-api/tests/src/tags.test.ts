import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedTags,
  seedProperties,
  seedLocations,
  seedPropertyTypes,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Tags API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedTags();
  });

  describe("GET /tags", () => {
    it("should fetch all tags successfully", async () => {
      const response = await client.api.tags.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags.$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /tags/paginate", () => {
    it("should paginate tags successfully", async () => {
      const response = await client.api.tags.paginate.$post(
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

    it("should search tags by name", async () => {
      const response = await client.api.tags.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchBy: "name",
            searchKey: "Pet",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should handle pagination parameters", async () => {
      const response = await client.api.tags.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 5,
            orderBy: "name",
            sortorder: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags.paginate.$post({
        json: { pageNumber: 1, perPage: 10 },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("GET /tags/:id", () => {
    it("should fetch tag by ID successfully", async () => {
      const response = await client.api.tags[":id"].$get(
        { param: { id: uids.tags.petFriendly } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id", uids.tags.petFriendly);
      expect(data).toHaveProperty("name", "Pet Friendly");
      expect(data).toHaveProperty("color", "#10B981");
    });

    it("should return 404 for non-existent tag", async () => {
      const response = await client.api.tags[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Tag not found");
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.tags[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags[":id"].$get({
        param: { id: uids.tags.petFriendly },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /tags", () => {
    it("should create tag successfully", async () => {
      const newTag = {
        name: "Test Tag",
        color: "#FF5733",
      };

      const response = await client.api.tags.$post(
        { json: newTag },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("name", newTag.name);
      expect(data).toHaveProperty("color", newTag.color);
    });

    it("should create tag without color", async () => {
      const newTag = {
        name: "Simple Tag",
      };

      const response = await client.api.tags.$post(
        { json: newTag },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", newTag.name);
    });

    it("should fail with empty name", async () => {
      const invalidTag = {
        name: "",
      };

      const response = await client.api.tags.$post(
        { json: invalidTag },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags.$post({
        json: { name: "Test Tag" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /tags/:id", () => {
    it("should update tag successfully", async () => {
      const updateData = {
        name: "Updated Pet Friendly",
        color: "#00FF00",
      };

      const response = await client.api.tags[":id"].$patch(
        {
          param: { id: uids.tags.petFriendly },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", updateData.name);
      expect(data).toHaveProperty("color", updateData.color);
    });

    it("should update only name", async () => {
      const updateData = {
        name: "Partially Updated Tag",
      };

      const response = await client.api.tags[":id"].$patch(
        {
          param: { id: uids.tags.hillStation },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", updateData.name);
      expect(data).toHaveProperty("color", "#3B82F6"); // Should remain unchanged
    });

    it("should fail with empty update data", async () => {
      const response = await client.api.tags[":id"].$patch(
        {
          param: { id: uids.tags.petFriendly },
          json: {},
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 500 for non-existent tag", async () => {
      const response = await client.api.tags[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: { name: "Updated" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(500);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags[":id"].$patch({
        param: { id: uids.tags.petFriendly },
        json: { name: "Updated" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /tags/:id", () => {
    it("should delete tag successfully", async () => {
      // First create a tag to delete
      const newTag = {
        name: "To Delete Tag",
        color: "#FF0000",
      };

      const createResponse = await client.api.tags.$post(
        { json: newTag },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(createResponse.status).toBe(201);
      const { data: createdTag } = await createResponse.json();

      // Then delete it
      const deleteResponse = await client.api.tags[":id"].$delete(
        { param: { id: createdTag.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(deleteResponse.status).toBe(200);
      const { success, message } = await deleteResponse.json();
      expect(success).toBe(true);
      expect(message).toBe("Tag deleted successfully");

      // Verify deletion
      const getResponse = await client.api.tags[":id"].$get(
        { param: { id: createdTag.id } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(getResponse.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.tags[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.tags[":id"].$delete({
        param: { id: uids.tags.petFriendly },
      });
      expect(response.status).toBe(401);
    });
  });
});
