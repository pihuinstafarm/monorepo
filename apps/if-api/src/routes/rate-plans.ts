import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, like, desc, asc } from "@repo/db/drizzle-orm";
import { requireAuth } from "../middleware/auth.ts";

const routes = new Hono();

// Validation schemas matching the DB schema
const createRatePlanSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  baseRate: z.number().min(0),
  weekendRate: z.number().optional(),
  seasonalRate: z.number().optional(),
  currency: z.string().default("INR"),
  validFrom: z.string().optional(),
  validTo: z.string().optional(),
  isActive: z.boolean().default(true),
});

const updateRatePlanSchema = createRatePlanSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginationSchema = z.object({
  page: z.number().default(1),
  limit: z.number().default(10),
  search: z.string().optional(),
  orderBy: z
    .enum([
      "name",
      "baseRate",
      "weekendRate",
      "seasonalRate",
      "currency",
      "validFrom",
      "validTo",
      "isActive",
      "createdAt",
      "updatedAt",
    ])
    .optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid rate plan ID format"),
});

const ratePlans = routes
  // Get all rate plans
  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.ratePlans)
        .orderBy(desc(s.ratePlans.createdAt))
        .execute();
      return c.json({ data: result }, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Failed to fetch rate plans" }, 500);
    }
  })

  // Search and paginate rate plans
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const {
          page,
          limit,
          search,
          orderBy = "createdAt",
          sortorder = "desc",
        } = c.req.valid("json");
        const offset = (page - 1) * limit;
        let query = db.select().from(s.ratePlans).$dynamic();
        if (search) {
          query = query.where(like(s.ratePlans.name, `%${search}%`));
        }
        const orderColumn = s.ratePlans[orderBy] || s.ratePlans.createdAt;
        const orderFn = sortorder === "asc" ? asc : desc;
        query = query.orderBy(orderFn(orderColumn));
        const result = await query.limit(limit).offset(offset).execute();
        return c.json(
          {
            data: result,
            pagination: { page, limit, hasMore: result.length === limit },
          },
          200
        );
      } catch (error) {
        console.error(error);
        return c.json({ error: "Failed to paginate rate plans" }, 500);
      }
    }
  )

  // Get rate plan by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [item] = await db
        .select()
        .from(s.ratePlans)
        .where(eq(s.ratePlans.id, id))
        .limit(1)
        .execute();
      if (!item) {
        return c.json({ error: "Rate plan not found" }, 404);
      }
      return c.json({ data: item }, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Failed to fetch rate plan" }, 500);
    }
  })

  // Create new rate plan
  .post(
    "/",
    requireAuth,
    zValidator("json", createRatePlanSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const [result] = await db.insertAsAdmin(
          authUser.uid,
          s.ratePlans,
          data
        );
        return c.json({ data: result }, 201);
      } catch (error) {
        console.error(error);
        return c.json({ error: "Failed to create rate plan" }, 409);
      }
    }
  )

  // Delete rate plan
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        const [deleted] = await db.deleteAsAdmin(
          authUser.uid,
          s.ratePlans,
          eq(s.ratePlans.id, id)
        );
        if (!deleted) {
          return c.json({ error: "Rate plan not found" }, 404);
        }
        return c.json(
          {
            message: "Rate plan deleted successfully",
            deletedBy: authUser.uid,
          },
          200
        );
      } catch (error) {
        console.error(error);
        return c.json({ error: "Failed to delete rate plan" }, 500);
      }
    }
  )

  // Update rate plan (PATCH)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateRatePlanSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const [existing] = await db
          .select()
          .from(s.ratePlans)
          .where(eq(s.ratePlans.id, id))
          .limit(1)
          .execute();
        if (!existing) {
          return c.json({ error: "Rate plan not found" }, 404);
        }
        const [updated] = await db.updateAsAdmin(
          authUser.uid,
          s.ratePlans,
          data,
          eq(s.ratePlans.id, id)
        );

        if (!updated) {
          return c.json({ error: "Failed to update rate plan" }, 500);
        }
        return c.json({ data: updated }, 200);
      } catch (error) {
        console.error(error);
        return c.json({ error: "Failed to update rate plan" }, 500);
      }
    }
  );

export default ratePlans;
export type RatePlansType = typeof ratePlans;
