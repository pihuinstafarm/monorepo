import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedSettings, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Settings API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedSettings();
  });

  describe("GET /settings/:id", () => {
    it("should fetch setting by ID successfully", async () => {
      const response = await client.api.settings[":id"].$get(
        { param: { id: uids.settings.websiteSettings } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("id", uids.settings.websiteSettings);
      expect(data).toHaveProperty("site_title");
      expect(data).toHaveProperty("support_email");
    });

    it("should return 404 for non-existent setting", async () => {
      const response = await client.api.settings[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { success, message } = await response.json();
      expect(success).toBe(false);
      expect(message).toBe("Setting not found");
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.settings[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should fail without authentication", async () => {
      const response = await client.api.settings[":id"].$get({
        param: { id: uids.settings.websiteSettings },
      });
      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /settings/:id", () => {
    it("should update setting successfully with value field", async () => {
      const updateData = {
        value: {
          site_title: "Updated InstaFarms",
          support_email: "updated@instafarms.in",
        },
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("site_title", "Updated InstaFarms");
      expect(data).toHaveProperty("support_email", "updated@instafarms.in");
    });

    it("should update setting successfully with direct fields", async () => {
      const updateData = {
        site_title: "Direct Update InstaFarms",
        central_phone: "9999999999",
        description: "Updated description",
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("site_title", "Direct Update InstaFarms");
      expect(data).toHaveProperty("central_phone", "9999999999");
      expect(data).toHaveProperty("description", "Updated description");
    });

    it("should merge with existing values when updating", async () => {
      // First update to set some values
      const firstUpdate = {
        value: {
          site_title: "First Update",
          new_field: "new value",
        },
      };

      await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: firstUpdate,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      // Second update should merge with existing
      const secondUpdate = {
        value: {
          site_title: "Second Update",
          another_field: "another value",
        },
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: secondUpdate,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);
      expect(data).toHaveProperty("site_title", "Second Update");
      expect(data).toHaveProperty("new_field", "new value"); // Should be preserved
      expect(data).toHaveProperty("another_field", "another value");
    });

    it("should return 404 for non-existent setting", async () => {
      const updateData = {
        site_title: "Updated Title",
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: "550e8400-e29b-41d4-a716-446655440999" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
      const { error } = await response.json();
      expect(error).toBe("Setting not found");
    });

    it("should return 400 for invalid input data", async () => {
      const invalidData = {
        supportEmail: "invalid-email", // Invalid email format
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: invalidData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should return 400 for invalid UUID format", async () => {
      const updateData = {
        site_title: "Updated Title",
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: "invalid-uuid" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { success, message } = await response.json();
      expect(success).toBe(false);
    });

    it("should fail without authentication", async () => {
      const updateData = {
        site_title: "Updated Title",
      };

      const response = await client.api.settings[":id"].$patch({
        param: { id: uids.settings.websiteSettings },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("Website Settings Fields", () => {
    it("should handle all website settings fields", async () => {
      const websiteSettings = {
        centralPhone: "1234567890",
        supportPhone: "0987654321",
        metaDescription: "Test meta description",
        metaTitle: "Test meta title",
        whatsappPhone: "1111111111",
        homePhone: "2222222222",
        metaKeywords: "test,keywords",
        siteTitle: "Test Site",
        supportEmail: "test@example.com",
        description: "Test description",
      };

      const response = await client.api.settings[":id"].$patch(
        {
          param: { id: uids.settings.websiteSettings },
          json: websiteSettings,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);
      const { success, data } = await response.json();
      expect(success).toBe(true);

      // Check that all fields are updated
      Object.entries(websiteSettings).forEach(([key, value]) => {
        const snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
        expect(data).toHaveProperty(snakeKey, value);
      });
    });
  });
});
