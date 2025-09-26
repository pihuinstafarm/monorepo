import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedCarousel,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
  seedCarouselPhotos,
  uids,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);
const SLIDE1_ID = uids.carousel.slide1;
const SUNSET_VILLA_ID = uids.properties.sunsetVilla;

const client = hc<AppType>("http://localhost:3000");

describe("Carousel API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedCarousel();
    await seedCarouselPhotos();
  });

  describe("GET /carousel", () => {
    it("should fetch all carousel items successfully", async () => {
      const response = await client.api.carousel.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel fetch");
        throw new Error("Carousel fetch failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("heading");
      expect(data[0]).toHaveProperty("property");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.carousel.$get({});

      expect(response.status).toBe(401);
    });
  });

  describe("GET /carousel/:id", () => {
    it("should fetch carousel item details successfully", async () => {
      const response = await client.api.carousel[":id"].$get(
        { param: { id: SLIDE1_ID } },
        { headers: { authorization: TEST_TOKEN } }
      );
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel item fetch");
        throw new Error("Carousel item fetch failed, no data returned");
      }
      console.log("Carousel Item Data:", data);
      expect(data.heading).toBe("Luxury Villa Experience");
      expect(data.subHeading).toBe("Book Sunset Villa for your dream vacation");
      expect(data.property).toBe(SUNSET_VILLA_ID);
    });

    it("should return 404 for non-existent carousel item", async () => {
      const response = await client.api.carousel[":id"].$get(
        { param: { id: "550e8400-e29b-41d4-a716-446655440999" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.carousel[":id"].$get(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("POST /carousel", () => {
    it("should create a new carousel item successfully", async () => {
      const newCarousel = {
        heading: "Test Carousel Item",
        subHeading: "Test description",
        property: SUNSET_VILLA_ID,
        weight: 5,
        slug: "test-carousel",
        bannerUrl: "https://example.com/banner.jpg",
        altText: "Test banner",
      };

      const response = await client.api.carousel.$post(
        { json: newCarousel },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel creation");
        throw new Error("Carousel creation failed, no data returned");
      }

      expect(data).toHaveProperty("id");
      expect(data.heading).toBe("Test Carousel Item");
      expect(data.subHeading).toBe("Test description");
      expect(data.property).toBe(SUNSET_VILLA_ID);
    });

    it("should return 400 for invalid carousel data", async () => {
      const invalidCarousel = {
        subHeading: "Test description",
        // Missing required heading field
      };

      const response = await client.api.carousel.$post(
        { json: invalidCarousel as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 for non-existent property", async () => {
      const carouselWithInvalidProperty = {
        heading: "Test Carousel",
        property: "550e8400-e29b-41d4-a716-446655440999", // Non-existent property
      };

      const response = await client.api.carousel.$post(
        { json: carouselWithInvalidProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 for unauthorized access", async () => {
      const newCarousel = {
        heading: "Test Carousel Item",
        subHeading: "Test description",
        property: SUNSET_VILLA_ID,
      };

      const response = await client.api.carousel.$post(
        { json: newCarousel },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /carousel/:id", () => {
    it("should update carousel item successfully", async () => {
      // First create a carousel item
      const newCarousel = {
        heading: "Test Update Carousel",
        subHeading: "Original description",
        property: SUNSET_VILLA_ID,
        weight: 3,
      };

      const createResponse = await client.api.carousel.$post(
        { json: newCarousel },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCarousel } = await createResponse.json();
      if (!createdCarousel) {
        console.error("No data returned from carousel creation");
        throw new Error("Carousel creation failed, no data returned");
      }
      const carouselId = createdCarousel.id;

      // Update the carousel item
      const updateData = {
        heading: "Updated Carousel Item",
        subHeading: "Updated description",
        weight: 8,
      };

      const response = await client.api.carousel[":id"].$patch(
        { param: { id: carouselId }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      if (!response.ok) {
        console.error("Failed to update carousel:", response.status);
        throw new Error("Failed to update carousel details");
      }
      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel update");
        throw new Error("Carousel update failed, no data returned");
      }
      expect(data.heading).toBe("Updated Carousel Item");
      expect(data.subHeading).toBe("Updated description");
    });

    it("should return 500 for non-existent carousel update", async () => {
      const updateData = {
        heading: "Updated Name",
      };

      const response = await client.api.carousel[":id"].$patch(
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
        heading: "Updated Name",
      };

      const response = await client.api.carousel[":id"].$patch(
        {
          param: { id: SLIDE1_ID },
          json: updateData,
        },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("POST /carousel/paginate", () => {
    it("should paginate carousel items successfully", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "heading" as const,
        searchKey: "Luxury",
        orderBy: "heading",
        sortorder: "desc" as const,
      };

      const response = await client.api.carousel.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel pagination");
        throw new Error("Carousel pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty("heading");
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "heading" as const,
        searchKey: "NonExistentCarousel",
        orderBy: "heading",
        sortorder: "desc" as const,
      };

      const response = await client.api.carousel.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        console.error("No data returned from carousel pagination");
        throw new Error("Carousel pagination failed, no data returned");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });

    it("should return 401 for unauthorized access", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
      };

      const response = await client.api.carousel.paginate.$post(
        { json: paginationData },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /carousel/:id", () => {
    it("should delete carousel item successfully", async () => {
      // First create a carousel item
      const newCarousel = {
        heading: "Delete Test Carousel",
        subHeading: "To be deleted",
        property: SUNSET_VILLA_ID,
        weight: 2,
      };

      const createResponse = await client.api.carousel.$post(
        { json: newCarousel },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdCarousel } = await createResponse.json();
      if (!createdCarousel) {
        console.error("No data returned from carousel creation");
        throw new Error("Carousel creation failed, no data returned");
      }
      const carouselId = createdCarousel.id;

      // Delete the carousel item
      const response = await client.api.carousel[":id"].$delete(
        { param: { id: carouselId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.message).toBe("Carousel item deleted successfully");
    });

    it("should return 401 for unauthorized access", async () => {
      const response = await client.api.carousel[":id"].$delete(
        { param: { id: SLIDE1_ID } },
        { headers: {} } // No authorization header
      );

      expect(response.status).toBe(401);
    });

    it("should return 400 for invalid UUID format", async () => {
      const response = await client.api.carousel[":id"].$delete(
        { param: { id: "invalid-uuid" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });
});
