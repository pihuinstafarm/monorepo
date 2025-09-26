import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, sql } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth, optionalAuth } from "../middleware/auth.ts";

const server = new Hono();

const createSafetyHygieneSchema = z.object({
  name: z.string().min(1, "Safety hygiene name is required"),
  icon: z.string().optional(),
});

const updateSafetyHygieneSchema = z
  .object({
    name: z.string().min(1).optional(),
    icon: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.string().nullish(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});
const idParamSchema = z.object({ id: z.string().uuid("Invalid ID format") });
const safetyHygiene = server
  .get("/", optionalAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.safetyHygiene)
        .orderBy(asc(s.safetyHygiene.name));

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  .post(
    "/paginate",
    optionalAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const {
          pageNumber = 1,
          perPage = 10,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
        } = c.req.valid("json");
        let query = db.select().from(s.safetyHygiene).$dynamic();
        if (searchKey && searchBy === "name")
          query = query.where(like(s.safetyHygiene.name, `%${searchKey}%`));
        if (orderBy) {
          const cols: Record<string, any> = {
            name: s.safetyHygiene.name,
            icon: s.safetyHygiene.icon,
            created_at: s.safetyHygiene.createdAt,
            updated_at: s.safetyHygiene.updatedAt,
          };
          const dir = sortorder === "asc" ? asc : desc;
          query = query.orderBy(dir(cols[orderBy] || s.safetyHygiene.name));
        }
        query = query.limit(perPage).offset((pageNumber - 1) * perPage);
        const result = await query;
        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Get safety hygiene by ID - accessible to users and admins
  .get("/:id", optionalAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [result] = await db
        .select()
        .from(s.safetyHygiene)
        .where(eq(s.safetyHygiene.id, id))
        .limit(1);
      if (!result)
        return c.json(
          { success: false, data: null, message: "Not found" },
          404
        );
      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create safety hygiene - admin only
  .post(
    "/",
    requireAuth,
    zValidator("json", createSafetyHygieneSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const [result] = await db.insertAsAdmin(
          authUser.uid,
          s.safetyHygiene,
          data
        );
        if (!result)
          return c.json(
            { success: false, data: null, message: "Creation failed" },
            500
          );
        return c.json({ success: true, data: result }, 201);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Update safety hygiene - admin only
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateSafetyHygieneSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const [result] = await db.updateAsAdmin(
          authUser.uid,
          s.safetyHygiene,
          data,
          eq(s.safetyHygiene.id, id)
        );
        if (!result)
          return c.json(
            { success: false, data: null, message: "Update failed" },
            500
          );
        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Delete safety hygiene - admin only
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
          s.safetyHygiene,
          eq(s.safetyHygiene.id, id)
        );
        return c.json(
          { success: true, data: null, message: "Deleted successfully" },
          200
        );
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default safetyHygiene;
export type SafetyHygieneType = typeof safetyHygiene;
