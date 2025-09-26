import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";

const routes = new Hono();

// Validation schemas
const createTagSchema = z.object({
  name: z.string().min(1, "Tag name is required"),
  color: z.string().optional(),
});

const updateTagSchema = z
  .object({
    name: z.string().min(1).optional(),
    color: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name", "createdAt", "updatedAt"]).optional(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid tag ID format"),
});

// Get all tags
const tags = routes
  .get("/", requireAuth, async (c) => {
    try {
      const result = await db.select().from(s.tags).orderBy(asc(s.tags.name));

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate tags
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const {
          pageNumber = 1,
          perPage = 5,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
        } = requestData;

        let query = db.select().from(s.tags).$dynamic();

        // Add search condition
        if (searchKey && searchBy) {
          const columnMap: Record<string, typeof s.tags.name> = {
            name: s.tags.name,
          };
          const searchColumn = columnMap[searchBy] || s.tags.name;
          query = query.where(like(searchColumn, `%${searchKey}%`));
        }

        if (orderBy) {
          const columnMap: Record<
            string,
            | typeof s.tags.name
            | typeof s.tags.createdAt
            | typeof s.tags.updatedAt
          > = {
            name: s.tags.name,
            createdAt: s.tags.createdAt,
            updatedAt: s.tags.updatedAt,
          };
          const orderColumn = columnMap[orderBy] || s.tags.name;
          const orderDirection = sortorder === "asc" ? asc : desc;
          query = query.orderBy(orderDirection(orderColumn));
        }

        if (pageNumber && perPage) {
          const offset = (pageNumber - 1) * perPage;
          query = query.limit(perPage).offset(offset);
        }
        const result = await query;

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        return c.json({ success: false, data: null, message: msg }, 500);
      }
    }
  )
  // Get tag by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");

      const [tag] = await db
        .select()
        .from(s.tags)
        .where(eq(s.tags.id, id))
        .limit(1);

      if (!tag) {
        return c.json(
          { success: false, data: null, message: "Tag not found" },
          404
        );
      }

      return c.json({ success: true, data: tag }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { success: false, data: null, message: "Invalid tag ID format" },
          400
        );
      }
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new tag - matches JavaScript POST /
  .post("/", requireAuth, zValidator("json", createTagSchema), async (c) => {
    try {
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      // Check if tag name already exists

      const [result] = await db.insertAsAdmin(authUser.uid, s.tags, data);

      if (!result) {
        return c.json(
          { success: false, data: null, message: "Failed to create tag" },
          500
        );
      }

      return c.json({ success: true, data: result }, 201);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: "Failed to create tag" },
        500
      );
    }
  })
  // Update tag - matches JavaScript PATCH /:id
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateTagSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const [result] = await db.updateAsAdmin(
          authUser.uid,
          s.tags,
          data,
          eq(s.tags.id, id)
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to update tag" },
            500
          );
        }
        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        return c.json({ success: false, data: null, message: msg }, 500);
      }
    }
  )
  // Delete tag - matches JavaScript DELETE /:id
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await db.deleteAsAdmin(authUser.uid, s.tags, eq(s.tags.id, id));

        return c.json(
          { success: true, data: null, message: "Tag deleted successfully" },
          200
        );
      } catch (error: any) {
        if (error instanceof z.ZodError) {
          return c.json(
            { success: false, data: null, message: "Invalid tag ID format" },
            400
          );
        }
        const msg = error instanceof Error ? error.message : "Unknown error";
        return c.json({ success: false, data: null, message: msg }, 500);
      }
    }
  );

export default tags;
export type TagsType = typeof tags;
