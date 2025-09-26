import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedSafetyHygiene, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Safety Hygiene API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedSafetyHygiene();
  });

  describe("GET /safety-hygiene", () => {
    it("should fetch all safety hygiene items successfully", async () => {
      const response = await client.api["safety-hygiene"].$get();

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api["safety-hygiene"].$get();
      expect(response.status).toBe(200);
    });
  });

  describe("POST /safety-hygiene/paginate", () => {
    it("should paginate safety hygiene items successfully", async () => {
      const response = await client.api["safety-hygiene"].paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should search safety hygiene by name", async () => {
      const response = await client.api["safety-hygiene"].paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
          searchBy: "name",
          searchKey: "Sanitized",
        },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should handle pagination parameters", async () => {
      const response = await client.api["safety-hygiene"].paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 5,
          orderBy: "name",
          sortorder: "asc",
        },
      });

      expect(response.status).toBe(200);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api["safety-hygiene"].paginate.$post({
        json: { pageNumber: 1, perPage: 10 },
      });
      expect(response.status).toBe(200);
    });
  });

  describe("GET /safety-hygiene/:id", () => {
    it("should fetch safety hygiene by ID successfully", async () => {
      const response = await client.api["safety-hygiene"][":id"].$get({
        param: { id: uids.safetyHygiene.fireExtinguisher },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id", uids.safetyHygiene.fireExtinguisher);
      expect(data).toHaveProperty("name");
    });

    it("should return 404 for non-existent safety hygiene", async () => {
      const response = await client.api["safety-hygiene"][":id"].$get({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
      });

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Not found");
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api["safety-hygiene"][":id"].$get({
        param: { id: uids.safetyHygiene.fireExtinguisher },
      });
      expect(response.status).toBe(200);
    });
  });

  describe("POST /safety-hygiene", () => {
    it("should create safety hygiene successfully", async () => {
      const newSafetyHygiene = {
        name: "Test Safety Feature",
        icon: "🧼",
      };

      const response = await client.api["safety-hygiene"].$post(
        { json: newSafetyHygiene },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("name", newSafetyHygiene.name);
      expect(data).toHaveProperty("icon", newSafetyHygiene.icon);
    });

    it("should create safety hygiene without icon", async () => {
      const newSafetyHygiene = {
        name: "Basic Safety Feature",
      };

      const response = await client.api["safety-hygiene"].$post(
        { json: newSafetyHygiene },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", newSafetyHygiene.name);
    });

    it("should fail with empty name", async () => {
      const invalidSafetyHygiene = {
        name: "",
      };

      const response = await client.api["safety-hygiene"].$post(
        { json: invalidSafetyHygiene },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["safety-hygiene"].$post({
        json: { name: "Test Feature" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /safety-hygiene/:id", () => {
    it("should update safety hygiene successfully", async () => {
      const updateData = {
        name: "Updated Safety Feature",
        icon: "🔒",
      };

      const response = await client.api["safety-hygiene"][":id"].$patch(
        {
          param: { id: uids.safetyHygiene.fireExtinguisher },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", updateData.name);
      expect(data).toHaveProperty("icon", updateData.icon);
    });

    it("should update only name", async () => {
      const updateData = {
        name: "Partially Updated Safety Feature",
      };

      const response = await client.api["safety-hygiene"][":id"].$patch(
        {
          param: { id: uids.safetyHygiene.fireExtinguisher },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("name", updateData.name);
    });

    it("should fail with empty update data", async () => {
      const response = await client.api["safety-hygiene"][":id"].$patch(
        {
          param: { id: uids.safetyHygiene.fireExtinguisher },
          json: {},
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 500 for non-existent safety hygiene", async () => {
      const response = await client.api["safety-hygiene"][":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: { name: "Updated" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(500);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["safety-hygiene"][":id"].$patch({
        param: { id: uids.safetyHygiene.fireExtinguisher },
        json: { name: "Updated" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /safety-hygiene/:id", () => {
    it("should delete safety hygiene successfully", async () => {
      // First create a safety hygiene to delete
      const newSafetyHygiene = {
        name: "To Delete Safety Feature",
        icon: "🗑️",
      };

      const createResponse = await client.api["safety-hygiene"].$post(
        { json: newSafetyHygiene },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(createResponse.status).toBe(201);
      const { data: createdSafetyHygiene } = await createResponse.json();

      // Then delete it
      const deleteResponse = await client.api["safety-hygiene"][":id"].$delete(
        { param: { id: createdSafetyHygiene.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(deleteResponse.status).toBe(200);
      const { success, message } = await deleteResponse.json();
      expect(success).toBe(true);
      expect(message).toBe("Deleted successfully");

      // Verify deletion
      const getResponse = await client.api["safety-hygiene"][":id"].$get({
        param: { id: createdSafetyHygiene.id },
      });
      expect(getResponse.status).toBe(404);
    });

    it("should fail without authentication", async () => {
      const response = await client.api["safety-hygiene"][":id"].$delete({
        param: { id: uids.safetyHygiene.fireExtinguisher },
      });
      expect(response.status).toBe(401);
    });
  });
});
