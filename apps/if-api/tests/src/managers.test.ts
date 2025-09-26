import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedManagers,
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

describe("Managers API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedManagers();
  });

  describe("GET /managers", () => {
    it("should fetch all managers successfully", async () => {
      const response = await client.api.managers.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.managers.$get();
      expect(response.status).toBe(401);
    });
  });

  describe("POST /managers/paginate", () => {
    it("should paginate managers successfully", async () => {
      const response = await client.api.managers.paginate.$post(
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
      const response = await client.api.managers.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            searchKey: "Arjun",
            searchBy: "firstName",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should sort by different fields", async () => {
      const response = await client.api.managers.paginate.$post(
        {
          json: {
            pageNumber: 1,
            perPage: 10,
            orderBy: "first_name",
            sortorder: "asc",
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toBeInstanceOf(Array);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.managers.paginate.$post({
        json: {
          pageNumber: 1,
          perPage: 10,
        },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /managers/:id", () => {
    it("should fetch manager by ID successfully", async () => {
      const response = await client.api.managers[":id"].$get(
        { param: { id: uids.managers.arjun } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("id", uids.managers.arjun);
      expect(data).toHaveProperty("firstName");
    });

    it("should return 404 for non-existent manager", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.managers[":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Manager not found");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.managers[":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.managers[":id"].$get({
        param: { id: uids.managers.arjun },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("POST /managers", () => {
    it("should create a new manager successfully", async () => {
      const newManager = {
        firstName: "Test",
        lastName: "Manager",
        email: "test@manager.com",
        mobileNumber: "9999999999",
        whatsappNumber: "9999999999",
        gender: "Male",
        alternateContact: "8888888888",
        addressDetails: {},
      };

      const response = await client.api.managers.$post(
        { json: newManager },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);
      const { data } = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("firstName", "Test");
      expect(data).toHaveProperty("mobileNumber", "9999999999");
    });

    it("should fail with missing required fields", async () => {
      const incompleteManager = {
        firstName: "Test",
        // Missing required fields
      };

      const response = await client.api.managers.$post(
        { json: incompleteManager as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const newManager = {
        firstName: "Test",
        lastName: "Manager",
        email: "test@manager.com",
        mobileNumber: "9999999999",
        gender: "Male",
      };

      const response = await client.api.managers.$post({
        json: newManager,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /managers/:id", () => {
    it("should update manager successfully", async () => {
      const updateData = {
        firstName: "Updated",
        lastName: "Manager",
        email: "updated@manager.com",
      };

      const response = await client.api.managers[":id"].$patch(
        {
          param: { id: uids.managers.arjun },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toHaveProperty("firstName", "Updated");
      expect(data).toHaveProperty("email", "updated@manager.com");
    });

    it("should return 404 for non-existent manager", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = { firstName: "Updated" };

      const response = await client.api.managers[":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Manager not found");
    });

    it("should fail without authentication", async () => {
      const updateData = { firstName: "Updated" };

      const response = await client.api.managers[":id"].$patch({
        param: { id: uids.managers.arjun },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /managers/:id", () => {
    it("should delete manager successfully", async () => {
      const response = await client.api.managers[":id"].$delete(
        { param: { id: uids.managers.rohit } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, message } = await response.json();
      expect(success).toBe(true);
      expect(message).toBe("Manager deleted successfully");
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.managers[":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.managers[":id"].$delete({
        param: { id: uids.managers.arjun },
      });

      expect(response.status).toBe(401);
    });
  });
});
