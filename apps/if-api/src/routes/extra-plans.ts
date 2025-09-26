import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, ne, desc, asc, and, like } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";

const routes = new Hono();

// Validation schemas matching the DB schema
const createExtraPlanSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().min(0),
  category: z.string().optional(),
  isActive: z.boolean().default(true),
  terms: z.string().optional(),
});

const updateExtraPlanSchema = createExtraPlanSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name", "description", "category"]).optional(),
  orderBy: z
    .enum(["name", "price", "category", "createdAt", "updatedAt"])
    .optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().uuid() });
const extraPlans = routes
  // Get all extra plans
  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.extraPlans)
        .orderBy(desc(s.extraPlans.createdAt));
      console.log("Extra Plans Data:", result);
      return c.json({ data: result }, 200);
    } catch (error) {
      return c.json({ error: "Failed to fetch extra plans" }, 500);
    }
  })

  // Paginate extra plans
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const {
          pageNumber = 1,
          perPage = 10,
          searchKey,
          searchBy,
          orderBy = "createdAt",
          sortorder = "desc",
        } = c.req.valid("json");
        let query = db.select().from(s.extraPlans).$dynamic();
        if (searchKey && searchBy) {
          query = query.where(like(s.extraPlans[searchBy], `%${searchKey}%`));
        }
        const orderColumn = s.extraPlans[orderBy] || s.extraPlans.createdAt;
        const orderFn = sortorder === "asc" ? asc : desc;
        query = query.orderBy(orderFn(orderColumn));
        query = query.limit(perPage).offset((pageNumber - 1) * perPage);
        const result = await query;
        return c.json({ data: result }, 200);
      } catch (error) {
        return c.json({ error: "Failed to paginate extra plans" }, 500);
      }
    }
  )

  // Get extra plan by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const result = await db
        .select()
        .from(s.extraPlans)
        .where(eq(s.extraPlans.id, id))
        .limit(1);
      if (result.length === 0) {
        return c.json(null, 404);
      }
      return c.json({ data: result[0]! }, 200);
    } catch (error) {
      return c.json({ error: "Failed to fetch extra plan" }, 500);
    }
  })

  // Create new extra plan
  .post(
    "/",
    requireAuth,
    zValidator("json", createExtraPlanSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const existingPlan = await db
          .select()
          .from(s.extraPlans)
          .where(eq(s.extraPlans.name, data.name))
          .limit(1);
        if (existingPlan.length > 0) {
          return c.json(
            { error: "Extra plan with this name already exists" },
            409
          );
        }
        const [result] = await db.insertAsAdmin(
          authUser.uid,
          s.extraPlans,
          data
        );
        if (!result) {
          return c.json({ error: "Failed to create extra plan" }, 500);
        }
        return c.json({ data: result }, 201);
      } catch (error) {
        return c.json({ error: "Failed to create extra plan" }, 500);
      }
    }
  )

  // Update extra plan
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateExtraPlanSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const [updatedData] = await db.updateAsAdmin(
          authUser.uid,
          s.extraPlans,
          data,
          eq(s.extraPlans.id, id)
        );
        if (!updatedData) {
          return c.json(
            { error: "Extra plan not found or update failed" },
            404
          );
        }
        return c.json(updatedData, 200);
      } catch (error) {
        return c.json({ error: "Failed to update extra plan" }, 500);
      }
    }
  )

  // Delete extra plan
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
          s.extraPlans,
          eq(s.extraPlans.id, id)
        );
        return c.text("", 200);
      } catch (error) {
        return c.json({ error: "Failed to delete extra plan" }, 500);
      }
    }
  );

export default extraPlans;
