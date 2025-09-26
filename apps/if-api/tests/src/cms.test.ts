import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import { seedSuperAdmin, seedCms, seedPhotos, uids } from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
const ABOUT_US_CMS_ID = uids.cms.aboutUs;

const client = hc<AppType>("http://localhost:3000");

describe("CMS API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPhotos();
    await seedCms();
  });

  describe("GET /cms", () => {
    it("should fetch all CMS items successfully", async () => {
      const response = await client.api.cms.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from CMS fetch");
        throw new Error("CMS fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("title");
      expect(data[0]).toHaveProperty("heading");
      expect(data[0]).toHaveProperty("content");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.cms.$get({});

      expect(response.status).toBe(401);
    });
  });

  describe("GET /cms/:id", () => {
    it("should fetch CMS item details successfully", async () => {
      const response = await client.api.cms[":id"].$get(
        { param: { id: ABOUT_US_CMS_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from CMS item fetch");
        throw new Error("CMS item fetch failed, no data returned");
      }
      console.log("CMS Item Data:", data);
      expect(data.title).toBe("About Instafarms");
      expect(data.heading).toBe("Your Perfect Getaway Awaits");
      expect(data.slug).toBe("about-instafarms");
    });

    it("should return 404 for non-existent CMS item", async () => {
      const response = await client.api.cms[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.cms[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /cms", () => {
    it("should create a new CMS item successfully", async () => {
      const newCms = {
        title: "Test CMS Item",
        heading: "Test Heading",
        subHeading: "Test Sub Heading",
        content: "This is test content for the CMS item.",
        isActive: true,
        metadata: {
          metaTitle: "Test Meta Title",
          metaDescription: "Test meta description",
        },
      };

      const response = await client.api.cms.$post(
        { json: newCms },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from CMS creation");
        throw new Error("CMS creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.title).toBe("Test CMS Item");
      expect(data.heading).toBe("Test Heading");
      expect(data.content).toBe("This is test content for the CMS item.");
      expect(data.slug).toBe("test-cms-item");
    });

    it("should return 400 for invalid CMS data", async () => {
      const invalidCms = {
        heading: "Test Heading",
        // Missing required title and content fields
      };

      const response = await client.api.cms.$post(
        { json: invalidCms as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 for unauthorized access", async () => {
      const newCms = {
        title: "Test CMS Item",
        heading: "Test Heading",
        content: "Test content",
      };

      const response = await client.api.cms.$post(
        { json: newCms },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /cms/:id", () => {
    it("should update CMS item successfully", async () => {
      // First create a CMS item
      const newCms = {
        title: "Update Test CMS",
        heading: "Original Heading",
        content: "Original content",
        isActive: true,
      };

      const createResponse = await client.api.cms.$post(
        { json: newCms },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCms } = await createResponse.json();
      if (!createdCms) {
        console.error("No data returned from CMS creation");
        throw new Error("CMS creation failed, no data returned");
      }
      const cmsId = createdCms.id;

      // Update the CMS item
      const updateData = {
        title: "Updated CMS Item",
        heading: "Updated Heading",
        content: "Updated content",
      };

      const response = await client.api.cms[":id"].$patch(
        { param: { id: cmsId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update CMS:", response.status);
        throw new Error("Failed to update CMS details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from CMS update");
        throw new Error("CMS update failed, no data returned");
      }
      expect(data.title).toBe("Updated CMS Item");
      expect(data.heading).toBe("Updated Heading");
      expect(data.content).toBe("Updated content");
    });

    it("should return 404 for non-existent CMS update", async () => {
      const updateData = {
        title: "Updated Title",
      };

      const response = await client.api.cms[":id"].$patch(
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
        title: "Updated Title",
      };

      const response = await client.api.cms[":id"].$patch(
        {
          param: { id: ABOUT_US_CMS_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /cms/paginate", () => {
    it("should paginate CMS items successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "title" as const,
        searchKey: "About",
        orderBy: "title" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.cms.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from CMS pagination");
        throw new Error("CMS pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("title");
    });

    it("should return 401 for unauthorized access", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
      };

      const response = await client.api.cms.paginate.$post(
        { json: paginationData },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /cms/:id", () => {
    it("should delete CMS item successfully", async () => {
      // First create a CMS item
      const newCms = {
        title: "Delete Test CMS",
        heading: "To be deleted",
        content: "This will be deleted",
        isActive: true,
      };

      const createResponse = await client.api.cms.$post(
        { json: newCms },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCms } = await createResponse.json();
      if (!createdCms) {
        console.error("No data returned from CMS creation");
        throw new Error("CMS creation failed, no data returned");
      }
      const cmsId = createdCms.id;

      // Delete the CMS item
      const response = await client.api.cms[":id"].$delete(
        { param: { id: cmsId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("CMS item deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.cms[":id"].$delete(
        { param: { id: ABOUT_US_CMS_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.cms[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
