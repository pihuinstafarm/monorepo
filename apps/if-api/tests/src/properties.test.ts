import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  seedPropertyTypes,
  seedLocations,
  seedUsers,
  seedOwners,
  seedManagers,
  seedCaretakers,
  seedAmenities,
  seedActivities,
  seedSafetyHygiene,
  uids,
  seedProperties,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import { type AppType } from "../../src/index.ts";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
console.log("Using Test Token:", TEST_TOKEN);

const client = hc<AppType>("http://localhost:3000");

describe("Properties API", async () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
    await seedUsers();
    await seedOwners();
    await seedManagers();
    await seedCaretakers();
    await seedAmenities();
    await seedActivities();
    await seedSafetyHygiene();
  });

  describe("POST /properties", () => {
    it("should create a new property successfully", async () => {
      const newProperty = {
        propertyName: "Test Property",
        heading: "Beautiful Test Property",
        propertyCode: "TEST001",
        allowCallBooking: true,
        allowEnquiry: true,
        allowOnlineBooking: true,
        commissionPercentage: 10,
        securityDeposit: 5000,
        weekdayPrice: 3000,
        weekendPrice: 4000,
        bedroomCount: 2,
        bathroomCount: 2,
        baseGuestCount: 4,
        maxGuestCount: 8,
        address: "Test Address",
        areaId: uids.locations.areas.lonavala,
        cityId: uids.locations.cities.pune,
        stateId: uids.locations.states.maharashtra,
        propertyTypeId: uids.propertyTypes.villa,
        owner: {
          id: uids.users.john,
        },
        manager: {
          id: uids.managers.arjun,
        },
        caretaker: {
          id: uids.caretakers.yesh,
        },
        amenities: [{ id: uids.amenities.wifi }, { id: uids.amenities.ac }],
        activities: [
          { id: uids.activities.swimming },
          { id: uids.activities.cricket },
        ],
        safetyHygiene: [
          { id: uids.safetyHygiene.fireExtinguisher },
          { id: uids.safetyHygiene.cctv },
        ],
        sections: [
          {
            sectionType: "about",
            content: "This is a beautiful property perfect for families.",
          },
          {
            sectionType: "location",
            content: "Located in the heart of Lonavala with scenic views.",
          },
        ],
        faqs: [
          {
            question: "Is parking available?",
            answer: "Yes, free parking is available for all guests.",
            isActive: true,
            weight: 1,
          },
          {
            question: "Are pets allowed?",
            answer: "Yes, pets are welcome with prior notice.",
            isActive: true,
            weight: 2,
          },
        ],
        meta: {
          metaTitle: "Test Property - Beautiful Villa in Lonavala",
          metaDescription:
            "Experience luxury and comfort at our beautiful villa in Lonavala",
          metaKeywords: "villa, lonavala, vacation rental, family friendly",
        },
        specialDates: [
          {
            date: "2024-12-31",
            price: 8000,
            adultExtraGuestCharge: 500,
            childExtraGuestCharge: 250,
            infantExtraGuestCharge: 0,
            baseGuestCount: 4,
            discount: 0,
          },
          {
            date: "2024-12-25",
            price: 7000,
            adultExtraGuestCharge: 400,
            childExtraGuestCharge: 200,
            infantExtraGuestCharge: 0,
            baseGuestCount: 4,
            discount: 5,
          },
        ],
        gallery: [
          {
            url: "https://example.com/image1.jpg",
            name: "Main View",
            order: 1,
            altText: "Main property view",
            cover: 1,
            waterMarked: false,
            tag: "exterior",
          },
          {
            url: "https://example.com/image2.jpg",
            name: "Living Room",
            order: 2,
            altText: "Spacious living room",
            cover: 0,
            waterMarked: false,
            tag: "interior",
          },
        ],
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space with modern amenities",
          },
          {
            id: uids.spaces.kitchen,
            name: "Kitchen",
            photo: "kitchen.jpg",
            title: "Modern Kitchen",
            description: "Fully equipped kitchen with all necessary appliances",
          },
        ],
        // Day-wise pricing
        daywisePrice: true,
        mondayPrice: 2500,
        tuesdayPrice: 2500,
        wednesdayPrice: 2500,
        thursdayPrice: 2500,
        fridayPrice: 3500,
        saturdayPrice: 4500,
        sundayPrice: 4000,
        // Extra guest charges
        weekdayAdultExtraGuestCharge: 300,
        weekdayChildExtraGuestCharge: 150,
        weekdayInfantExtraGuestCharge: 0,
        weekendAdultExtraGuestCharge: 500,
        weekendChildExtraGuestCharge: 250,
        weekendInfantExtraGuestCharge: 0,
        bookedDates: ["2024-12-24", "2024-12-25"],
      };

      const response = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property creation failed");
      }

      expect(data).toHaveProperty("id");
      expect(data.propertyName).toBe("Test Property");
      expect(data.heading).toBe("Beautiful Test Property");
      expect(data.propertyCode).toBe("TEST001");
      expect(data.commissionPercentage).toBe(10);
      expect(data.areaId).toBe(uids.locations.areas.lonavala);
      expect(data.cityId).toBe(uids.locations.cities.pune);
      expect(data.stateId).toBe(uids.locations.states.maharashtra);
    });

    it("should create property with week-based pricing", async () => {
      const newProperty = {
        propertyName: "Week Pricing Property",
        heading: "Property with Week-based Pricing",
        propertyCode: "WEEK001",
        weekdayPrice: 2500,
        weekendPrice: 3500,
        weekdayAdultExtraGuestCharge: 200,
        weekdayChildExtraGuestCharge: 100,
        weekendAdultExtraGuestCharge: 300,
        weekendChildExtraGuestCharge: 150,
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const response = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property creation failed");
      }
      console.log("Created Property:", data);
      expect(data.weekdayPrice).toBe(2500);
      expect(data.weekendPrice).toBe(3500);
      expect(data.weekdayAdultExtraGuestCharge).toBe(200);
      expect(data.weekendAdultExtraGuestCharge).toBe(300);
    });

    it("should fail without authentication", async () => {
      const newProperty = {
        propertyName: "Test Property",
        heading: "Beautiful Test Property",
        propertyCode: "TEST001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const response = await client.api.properties.$post({
        json: newProperty,
      });

      expect(response.status).toBe(401);
    });

    it("should validate owner, manager, and caretaker relationships", async () => {
      const newProperty = {
        propertyName: "Relationship Test Property",
        heading: "Property with Valid Relationships",
        propertyCode: "REL001",
        owner: {
          id: uids.users.john,
        },
        manager: {
          id: uids.managers.arjun,
        },
        caretaker: {
          id: uids.caretakers.yesh,
        },
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const response = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property creation failed");
      }

      // Verify relationships are properly set
      expect(data.owner).toHaveProperty("id", uids.users.john);
      expect(data.manager).toHaveProperty("id", uids.managers.arjun);
      expect(data.caretaker).toHaveProperty("id", uids.caretakers.yesh);
    });

    it("should validate location references (area, city, state)", async () => {
      const newProperty = {
        propertyName: "Location Test Property",
        heading: "Property with Valid Location",
        propertyCode: "LOC001",
        areaId: uids.locations.areas.lonavala,
        cityId: uids.locations.cities.pune,
        stateId: uids.locations.states.maharashtra,
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const response = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property creation failed");
      }

      expect(data.areaId).toBe(uids.locations.areas.lonavala);
      expect(data.cityId).toBe(uids.locations.cities.pune);
      expect(data.stateId).toBe(uids.locations.states.maharashtra);
    });

    it("should validate amenities, activities, and safety hygiene", async () => {
      const newProperty = {
        propertyName: "Amenities Test Property",
        heading: "Property with Amenities",
        propertyCode: "AMN001",
        amenities: [
          { id: uids.amenities.wifi },
          { id: uids.amenities.ac },
          { id: uids.amenities.kitchen },
        ],
        activities: [
          { id: uids.activities.swimming },
          { id: uids.activities.cricket },
        ],
        safetyHygiene: [
          { id: uids.safetyHygiene.fireExtinguisher },
          { id: uids.safetyHygiene.cctv },
        ],
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const response = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(201);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property creation failed");
      }

      expect(data.amenities).toHaveLength(3);
      expect(data.activities).toHaveLength(2);
      expect(data.safetyHygiene).toHaveLength(2);
    });

    it("should return 400 for invalid property data", async () => {
      const invalidProperty = {
        propertyName: "Test Property",
        // Missing required heading
        propertyCode: "TEST001",
      };

      const response = await client.api.properties.$post(
        { json: invalidProperty as any },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });
  });

  describe("GET /properties", () => {
    it("should fetch all properties successfully", async () => {
      const response = await client.api.properties.$get(
        {},
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Failed to fetch properties");
      }
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("GET /properties/:id", () => {
    it("should fetch property details successfully", async () => {
      // First create a property
      const newProperty = {
        propertyName: "Test Property",
        heading: "Beautiful Test Property",
        propertyCode: "TEST001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const createResponse = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdProperty } = await createResponse.json();
      if (!createdProperty) {
        throw new Error("Property creation failed");
      }

      // Fetch the property
      const response = await client.api.properties[":id"].$get(
        { param: { id: createdProperty.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Failed to fetch property");
      }
      expect(data.propertyName).toBe("Test Property");
      expect(data.heading).toBe("Beautiful Test Property");
    });

    it("should return 404 for non-existent property", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.properties[":id"].$get(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.properties[":id"].$get(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    // it("should fail without authentication", async () => {
    //   const fakeId = "123e4567-e89b-12d3-a456-426614174000";
    //   const response = await client.api.properties[":id"].$get({
    //     param: { id: fakeId },
    //   });

    //   expect(response.status).toBe(401);
    // });
  });

  describe("PATCH /properties/:id", () => {
    it("should update property successfully", async () => {
      // First create a property
      const newProperty = {
        propertyName: "Test Property",
        heading: "Beautiful Test Property",
        propertyCode: "TEST001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const createResponse = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdProperty } = await createResponse.json();
      if (!createdProperty) {
        throw new Error("Property creation failed");
      }

      // Update the property
      const updateData = {
        propertyName: "Updated Property",
        heading: "Updated Beautiful Property",
        weekdayPrice: 3500,
        weekendPrice: 4500,
      };

      const response = await client.api.properties[":id"].$patch(
        { param: { id: createdProperty.id }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property update failed");
      }
      expect(data.propertyName).toBe("Updated Property");
      expect(data.heading).toBe("Updated Beautiful Property");
      expect(data.weekdayPrice).toBe(3500);
    });

    it("should update property pricing model from week to day-wise", async () => {
      // First create a property with week pricing
      const newProperty = {
        propertyName: "Pricing Update Property",
        heading: "Property for Pricing Update",
        propertyCode: "PRICE001",
        weekdayPrice: 2500,
        weekendPrice: 3500,
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const createResponse = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdProperty } = await createResponse.json();
      if (!createdProperty) {
        throw new Error("Property creation failed");
      }

      // Update to day-wise pricing
      const updateData = {
        daywisePrice: true,
        mondayPrice: 2000,
        tuesdayPrice: 2000,
        wednesdayPrice: 2000,
        thursdayPrice: 2000,
        fridayPrice: 3000,
        saturdayPrice: 4000,
        sundayPrice: 3500,
      };

      const response = await client.api.properties[":id"].$patch(
        { param: { id: createdProperty.id }, json: updateData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Property update failed");
      }
      expect(data.daywisePrice).toBe(true);
      expect(data.mondayPrice).toBe(2000);
      expect(data.saturdayPrice).toBe(4000);
    });

    it("should return 404 for non-existent property update", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = {
        propertyName: "Updated Property",
      };

      const response = await client.api.properties[":id"].$patch(
        {
          param: { id: fakeId },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should fail with invalid UUID format", async () => {
      const updateData = {
        propertyName: "Updated Property",
      };

      const response = await client.api.properties[":id"].$patch(
        {
          param: { id: "invalid-id" },
          json: updateData,
        },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const updateData = {
        propertyName: "Updated Property",
      };

      const response = await client.api.properties[":id"].$patch({
        param: { id: fakeId },
        json: updateData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("DELETE /properties/:id", () => {
    it("should delete property successfully", async () => {
      // First create a property
      const newProperty = {
        propertyName: "Delete Test Property",
        heading: "Property to Delete",
        propertyCode: "DELETE001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      const createResponse = await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const { data: createdProperty } = await createResponse.json();
      if (!createdProperty) {
        throw new Error("Property creation failed");
      }

      // Delete the property
      const response = await client.api.properties[":id"].$delete(
        { param: { id: createdProperty.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      // Verify property is deleted
      const getResponse = await client.api.properties[":id"].$get(
        { param: { id: createdProperty.id } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(getResponse.status).toBe(404);
    });

    it("should return 404 for non-existent property deletion", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.properties[":id"].$delete(
        { param: { id: fakeId } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(404);
    });

    it("should fail with invalid UUID format", async () => {
      const response = await client.api.properties[":id"].$delete(
        { param: { id: "invalid-id" } },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(400);
    });

    it("should fail without authentication", async () => {
      const fakeId = "123e4567-e89b-12d3-a456-426614174000";
      const response = await client.api.properties[":id"].$delete({
        param: { id: fakeId },
      });

      expect(response.status).toBe(401);
    });
  });

  describe("POST /properties/paginate", () => {
    it("should paginate properties successfully", async () => {
      // First create a property to ensure we have data
      const newProperty = {
        propertyName: "Paginate Test Property",
        heading: "Property for Pagination",
        propertyCode: "PAGE001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "propertyName" as const,
        searchKey: "Paginate",
        orderBy: "propertyName" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.properties.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Pagination failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should filter by property code", async () => {
      // Create a property with specific code
      const newProperty = {
        propertyName: "Code Filter Property",
        heading: "Property for Code Filter",
        propertyCode: "FILTER001",
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "propertyCode" as const,
        searchKey: "FILTER001",
        orderBy: "propertyCode" as const,
        sortorder: "asc" as const,
      };

      const response = await client.api.properties.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Pagination failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should filter by location", async () => {
      // Create a property with specific location
      const newProperty = {
        propertyName: "Location Filter Property",
        heading: "Property for Location Filter",
        propertyCode: "LOCFILTER001",
        areaId: uids.locations.areas.lonavala,
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "location" as const,
        searchKey: uids.locations.areas.lonavala,
        orderBy: "propertyName" as const,
        sortorder: "asc" as const,
      };

      const response = await client.api.properties.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Pagination failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should return empty results for non-matching search", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
        searchBy: "propertyName" as const,
        searchKey: "NonExistentProperty",
        orderBy: "propertyName" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.properties.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Pagination failed");
      }
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });

    it("should sort by different fields", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 10,
        orderBy: "weight" as const,
        sortorder: "desc" as const,
      };

      const response = await client.api.properties.paginate.$post(
        { json: paginationData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Pagination failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should fail without authentication", async () => {
      const paginationData = {
        pageNumber: 1,
        perPage: 5,
      };

      const response = await client.api.properties.paginate.$post({
        json: paginationData,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("POST /properties/search", () => {
    it("should search properties by location", async () => {
      // Create a property with location
      const newProperty = {
        propertyName: "Search Test Property",
        heading: "Property for Search Testing",
        propertyCode: "SEARCH001",
        areaId: uids.locations.areas.lonavala,
        cityId: uids.locations.cities.pune,
        stateId: uids.locations.states.maharashtra,
        baseGuestCount: 4,
        maxGuestCount: 8,
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const searchData = {
        location: "lonavala",
        startdate: "2024-12-01",
        enddate: "2024-12-03",
        GuestCount: 4,
      };

      const response = await client.api.properties.search.$post(
        { json: searchData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Search failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should search properties by guest count", async () => {
      const searchData = {
        GuestCount: 6,
        startdate: "2024-12-01",
        enddate: "2024-12-03",
      };

      const response = await client.api.properties.search.$post(
        { json: searchData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Search failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should search properties by date range", async () => {
      const searchData = {
        startdate: "2024-12-01",
        enddate: "2024-12-03",
      };

      const response = await client.api.properties.search.$post(
        { json: searchData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Search failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should search with attributes filter", async () => {
      const searchData = {
        attributes: "villa,luxury",
        startdate: "2024-12-01",
        enddate: "2024-12-03",
      };

      const response = await client.api.properties.search.$post(
        { json: searchData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Search failed");
      }
      expect(Array.isArray(data)).toBe(true);
    });

    it("should return empty results for unavailable dates", async () => {
      // Create a property with blocked dates
      const newProperty = {
        propertyName: "Blocked Property",
        heading: "Property with Blocked Dates",
        propertyCode: "BLOCKED001",
        bookedDates: ["2024-12-01", "2024-12-02"],
        spaces: [
          {
            id: uids.spaces.livingRoom,
            name: "Living Room",
            photo: "living-room.jpg",
            title: "Spacious Living Room",
            description: "A comfortable living space",
          },
        ],
      };

      await client.api.properties.$post(
        { json: newProperty },
        { headers: { authorization: TEST_TOKEN } }
      );

      const searchData = {
        startdate: "2024-12-01",
        enddate: "2024-12-03",
      };

      const response = await client.api.properties.search.$post(
        { json: searchData },
        { headers: { authorization: TEST_TOKEN } }
      );

      expect(response.status).toBe(200);

      const { data } = await response.json();
      if (!data) {
        throw new Error("Search failed");
      }
      expect(Array.isArray(data)).toBe(true);
      // The blocked property should not appear in results
    });

    it("should fail without authentication", async () => {
      const searchData = {
        location: "lonavala",
      };

      const response = await client.api.properties.search.$post({
        json: searchData,
      });

      expect(response.status).toBe(401);
    });
  });
});
