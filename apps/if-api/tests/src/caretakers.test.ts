import { beforeEach, describe, expect, it } from "vitest";
import { hc } from "hono/client";
import {
  seedSuperAdmin,
  uids,
  seedProperties,
  seedPropertyTypes,
  seedLocations,
} from "@repo/db/seed";
import { resetDatabase } from "../utils/db-utils.js";
import type { AppType } from "../../src/index.ts";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";

const TEST_TOKEN = process.env.TEST_AUTH_TOKEN || "";
const client = hc<AppType>("http://localhost:3000");

describe("Caretakers API", () => {
  beforeEach(async () => {
    await resetDatabase();
    await seedSuperAdmin();
    await seedPropertyTypes();
    await seedLocations();
    await seedProperties();
  });

  it("should create a new caretaker", async () => {
    const newCaretaker = {
      firstName: "Jane",
      lastName: "Doe",
      email: "jane.doe@example.com",
      mobileNumber: "1234567890",
      gender: "Female" as const,
      addressDetails: [],
    };
    const res = await client.api.caretakers.$post(
      { json: newCaretaker },
      { headers: { authorization: TEST_TOKEN } }
    );
    expect(res.status).toBe(201);
    const { data } = await res.json();
    expect(data).toHaveProperty("id");
    expect(data.firstName).toBe("Jane");
  });

  it("should fetch caretaker by ID", async () => {
    // create first
    const { data: created } = await (
      await client.api.caretakers.$post(
        {
          json: {
            firstName: "Foo",
            mobileNumber: "0987654321",
            gender: "Other",
            addressDetails: [],
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      )
    ).json();

    // manually link caretaker to a seeded property
    await db.insertAsAdmin(uids.ADMIN_ID, s.caretakersOnProperties, {
      caretakerId: created.id,
      propertyId: uids.properties.sunsetVilla,
    });

    const res = await client.api.caretakers[":id"].$get(
      { param: { id: created.id } },
      { headers: { authorization: TEST_TOKEN } }
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.id).toBe(created.id);
  });

  it("should update caretaker details", async () => {
    // create
    const { data: created } = await (
      await client.api.caretakers.$post(
        {
          json: {
            firstName: "Old",
            mobileNumber: "1112223333",
            gender: "Male",
            addressDetails: [],
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      )
    ).json();
    // update
    const res = await client.api.caretakers[":id"].$patch(
      { param: { id: created.id }, json: { firstName: "Updated" } },
      { headers: { authorization: TEST_TOKEN } }
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.firstName).toBe("Updated");
  });

  it("should delete caretaker successfully", async () => {
    // create
    const { data: created } = await (
      await client.api.caretakers.$post(
        {
          json: {
            firstName: "Del",
            mobileNumber: "4445556666",
            gender: "Male",
            addressDetails: [],
          },
        },
        { headers: { authorization: TEST_TOKEN } }
      )
    ).json();

    // manually link caretaker to a seeded property
    await db.insertAsAdmin(uids.ADMIN_ID, s.caretakersOnProperties, {
      caretakerId: created.id,
      propertyId: uids.properties.sunsetVilla,
    });
    // delete
    const res = await client.api.caretakers[":id"].$delete(
      { param: { id: created.id } },
      { headers: { authorization: TEST_TOKEN } }
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.message).toBe("Caretaker deleted successfully");
  });
});
