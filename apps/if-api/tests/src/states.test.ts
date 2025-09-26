import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedLocations, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("States API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedLocations();
  });

  describe("GET /states", () => {
    it("should fetch all states successfully", async () => {
      const response = await client.api.states.$get();

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api.states.$get();
      expect(response.status).toBe(200);
    });

    it("should return states ordered by weight and name", async () => {
      const response = await client.api.states.$get();
      const { data } = await response.json();

      // Check if data is ordered (Maharashtra should be first due to highest weight)
      expect(data[0]).toHaveProperty("state", "Maharashtra");
      expect(data[0]).toHaveProperty("weight", "10.00");
    });
  });

  describe("POST /states/paginate", () => {
    it("should paginate states successfully", async () => {
      const response = await client.api.states.paginate.$post({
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

    it("should search states by name", async () => {
      const response = await client.api.states.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
          searchBy: "name",
          searchKey: "Maharashtra",
        },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should search states by weight", async () => {
      const response = await client.api.states.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
          searchBy: "weight",
          searchKey: "10",
        },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toBeInstanceOf(Array);
    });

    it("should handle pagination parameters", async () => {
      const response = await client.api.states.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 2,
          orderBy: "name",
          sortorder: "asc",
        },
      });

      expect(response.status).toBe(200);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api.states.paginate.$post({
        json: { pageNumber: 1, perPage: 10 },
      });
      expect(response.status).toBe(200);
    });
  });

  describe("GET /states/:id", () => {
    it("should fetch state by ID successfully", async () => {
      const response = await client.api.states[":id"].$get({
        param: { id: uids.locations.states.maharashtra },
      });

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id", uids.locations.states.maharashtra);
      expect(data).toHaveProperty("state", "Maharashtra");
    });

    it("should return 404 for non-existent state", async () => {
      const response = await client.api.states[":id"].$get({
        param: { id: "550e8400-e29b-41d4-a716-446655440999" },
      });

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.states[":id"].$get({
        param: { id: "invalid-uuid" },
      });

      expect(response.status).toBe(400);
      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should be accessible without authentication", async () => {
      const response = await client.api.states[":id"].$get({
        param: { id: uids.locations.states.maharashtra },
      });
      expect(response.status).toBe(200);
    });
  });

  describe("POST /states", () => {
    it("should create state successfully", async () => {
      const newState = {
        state: "Test State",
        weight: 5,
        featured: true,
      };

      const response = await client.api.states.$post(
        { json: newState },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("state", newState.state);
      expect(data).toHaveProperty("weight", "5.00");
      expect(data).toHaveProperty("featured", newState.featured);
      expect(data).toHaveProperty("slug", "test-state");
    });

    it("should create state with default values", async () => {
      const newState = {
        state: "Simple State",
      };

      const response = await client.api.states.$post(
        { json: newState },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("state", newState.state);
      expect(data).toHaveProperty("weight", "0.00");
      expect(data).toHaveProperty("featured", false);
    });

    it("should fail with empty name", async () => {
      const invalidState = {
        state: "",
      };

      const response = await client.api.states.$post(
        { json: invalidState },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.states.$post({
        json: { state: "Test State" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /states/:id", () => {
    it("should update state successfully", async () => {
      const updateData = {
        state: "Updated Maharashtra",
        weight: 15,
        featured: false,
      };

      const response = await client.api.states[":id"].$patch(
        {
          param: { id: uids.locations.states.maharashtra },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("state", updateData.state);
      expect(data).toHaveProperty("weight", "15.00");
      expect(data).toHaveProperty("featured", updateData.featured);
    });

    it("should update only specific fields", async () => {
      const updateData = {
        weight: 12,
      };

      const response = await client.api.states[":id"].$patch(
        {
          param: { id: uids.locations.states.karnataka },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("weight", "12.00");
      expect(data).toHaveProperty("state", "Karnataka"); // Should remain unchanged
    });

    it("should fail with empty update data", async () => {
      const response = await client.api.states[":id"].$patch(
        {
          param: { id: uids.locations.states.maharashtra },
          json: {},
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 for non-existent state", async () => {
      const response = await client.api.states[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: { state: "Updated" },
        },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(404);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.states[":id"].$patch({
        param: { id: uids.locations.states.maharashtra },
        json: { state: "Updated" },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /states/:id", () => {
    it("should delete state successfully", async () => {
      // First create a state to delete
      const newState = {
        state: "To Delete State",
        weight: 1,
      };

      const createResponse = await client.api.states.$post(
        { json: newState },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(createResponse.status).toBe(201);
      const { data: createdState } = await createResponse.json();

      // Then delete it
      const deleteResponse = await client.api.states[":id"].$delete(
        { param: { id: createdState.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(deleteResponse.status).toBe(200);
      const { success, message } = await deleteResponse.json();
      expect(success).toBe(true);
      expect(message).toBe("State deleted successfully");

      // Verify deletion
      const getResponse = await client.api.states[":id"].$get({
        param: { id: createdState.id },
      });
      expect(getResponse.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.states[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.states[":id"].$delete({
        param: { id: uids.locations.states.maharashtra },
      });
      expect(response.status).toBe(401);
    });
  });
});
