import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, asc, desc, like } from "@repo/db/drizzle-orm";
import { requireAuth, requireUserAuth } from "../middleware/auth.ts";
import { legacyContactReqMapper } from "../middleware/mappers/contact-req.ts";

const createContactRequestSchema = z.object({
  enquiryType: z.enum(["contact_request", "property_enquiry", "event_enquiry"]),
  firstName: z.string(),
  lastName: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string(),
  message: z.string().optional(),
  subject: z.string().optional(),
  status: z
    .enum(["pending", "in_progress", "resolved", "closed", "spam"])
    .default("pending"),
  city: z.string().optional(),
  propertyName: z.string().optional(),
  roomsCount: z.string().optional(),
  propertyDetails: z.string().optional(),
  viewed: z.number().optional(),
  eventType: z.string(),
  checkinDate: z.string().optional(),
  checkoutDate: z.string().optional(),
  guestCount: z.number().optional(),
});

const updateContactRequestSchema = createContactRequestSchema.partial();

const paginateSchema = z.object({
  enquiryType: z.enum(["contact_request", "property_enquiry", "event_enquiry"]),
  pageNumber: z.number().min(1).nullish(),
  perPage: z.number().min(1).max(100).nullish(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["firstName", "lastName", "email", "phoneNumber"]).nullish(),
  orderBy: z
    .enum(["firstName", "lastName", "email", "phoneNumber", "createdAt"])
    .nullish(),
  sortorder: z.enum(["asc", "desc"]).nullish(),
});
const routes = new Hono();
const idParamSchema = z.object({
  id: z.string().uuid("Invalid request ID format"),
});
const contactRequests = routes
  .use("*", legacyContactReqMapper)
  // Get all contact requests
  .get("/", requireAuth, async (c) => {
    try {
      const allRequests = await db
        .select()
        .from(s.enquiries)
        .orderBy(desc(s.enquiries.createdAt))
        .execute();
      return c.json({ data: allRequests }, 200);
    } catch (error) {
      console.error("Error fetching contact requests:", error);
      return c.json({ error: "Failed to fetch contact requests" }, 500);
    }
  })

  // Search and paginate contact requests
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const pageNumber = data.pageNumber || 1;
        const perPage = data.perPage || 10;
        const offset = (pageNumber - 1) * perPage;
        let query = db
          .select()
          .from(s.enquiries)
          .where(eq(s.enquiries.enquiryType, data.enquiryType))
          .$dynamic();
        if (data.searchKey && data.searchBy) {
          query = query.where(
            like(s.enquiries[data.searchBy], `%${data.searchKey}%`)
          );
        }
        const orderByField = data.orderBy || "createdAt";
        const sortOrder = data.sortorder || "desc";
        query = query.orderBy(
          sortOrder === "asc"
            ? asc(s.enquiries[orderByField])
            : desc(s.enquiries[orderByField])
        );
        const results = await query.limit(perPage).offset(offset).execute();
        return c.json({ data: results }, 200);
      } catch (error) {
        console.error("Error paginating contact requests:", error);
        return c.json({ error: "Failed to paginate contact requests" }, 500);
      }
    }
  )

  // Get single contact request
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [request] = await db
        .select()
        .from(s.enquiries)
        .where(eq(s.enquiries.id, id))
        .limit(1)
        .execute();
      if (!request) {
        return c.json(
          { success: false, data: null, message: "Contact request not found" },
          404
        );
      }
      return c.json({ data: request }, 200);
    } catch (error) {
      console.error("Error fetching contact request:", error);
      return c.json({ error: "Failed to fetch contact request" }, 500);
    }
  })

  // Create new contact request
  .post("/", zValidator("json", createContactRequestSchema), async (c) => {
    try {
      const data = c.req.valid("json");
      const [newRequest] = await db
        .insert(s.enquiries)
        .values({
          ...data,
          message: data.message || "",
          subject: data.subject || "",
        })
        .returning()
        .execute();
      return c.json({ data: newRequest }, 201);
    } catch (error) {
      console.error("Error creating contact request:", error);
      return c.json({ error: "Failed to create contact request" }, 500);
    }
  })

  // Delete contact request
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        await db.deleteAsAdmin(
          authUser.uid,
          s.enquiries,
          eq(s.enquiries.id, id)
        );
        return c.json(
          { success: true, message: "Contact request deleted successfully" },
          200
        );
      } catch (error) {
        console.error("Error deleting contact request:", error);
        return c.json({ error: "Failed to delete contact request" }, 500);
      }
    }
  )

  // Update contact request (PATCH)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateContactRequestSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const [updated] = await db.updateAsAdmin(
          authUser.uid,
          s.enquiries,
          data,
          eq(s.enquiries.id, id)
        );
        if (!updated) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Contact request not found",
            },
            404
          );
        }
        return c.json({ data: updated }, 200);
      } catch (error) {
        console.error("Error updating contact request:", error);
        return c.json({ error: "Failed to update contact request" }, 500);
      }
    }
  );

export default contactRequests;
export type ContactRequestsType = typeof contactRequests;
