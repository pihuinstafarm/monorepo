import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedDatabase, seedExtraPlans, seedSuperAdmin } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import type { AppType } from "../../src/index.js";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
const USER_TOKEN = process.env.TEST_USER_TOKEN || "";
const client = hc<AppType>("http://localhost:3000");

describe("Extra Plans API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedExtraPlans();
  });

  describe("GET /extra-plans", () => {
    it("should fetch all extra plans successfully", async () => {
      const response = await client.api["extra-plans"].$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("POST /extra-plans/paginate", () => {
    it("should paginate extra plans", async () => {
      const response = await client.api["extra-plans"].paginate.$post(
        { json: { pageNumber: 1, perPage: 5 } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("GET /extra-plans/:id", () => {
    it("should fetch extra plan by id", async () => {
      const newPlan = { name: "Get Extra", price: 10 };
      const createRes = await client.api["extra-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: created } = await createRes.json();
      const response = await client.api["extra-plans"][":id"].$get(
        { param: { id: created.id } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data.name).toBe("Get Extra");
    });
  });

  describe("POST /extra-plans", () => {
    it("should create a new extra plan", async () => {
      const newPlan = { name: "Test Extra", price: 15 };
      const response = await client.api["extra-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(201);
    });
  });

  describe("PATCH /extra-plans/:id", () => {
    it("should update extra plan", async () => {
      const newPlan = { name: "Patch Extra", price: 20 };
      const createRes = await client.api["extra-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: created } = await createRes.json();
      const response = await client.api["extra-plans"][":id"].$patch(
        { param: { id: created.id }, json: { price: 25 } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);
    });
  });

  describe("DELETE /extra-plans/:id", () => {
    it("should delete extra plan", async () => {
      const newPlan = { name: "Delete Extra", price: 30 };
      const createRes = await client.api["extra-plans"].$post(
        { json: newPlan },
        { headers: { authorization: TEST_TOKEN } }
      );
      const { data: created } = await createRes.json();
      const response = await client.api["extra-plans"][":id"].$delete(
        { param: { id: created.id } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);
    });
  });
});
