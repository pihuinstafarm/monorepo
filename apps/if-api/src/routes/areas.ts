import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth, optionalAuth } from "../middleware/auth.ts";
import { legacyAreasMapper } from "../middleware/mappers/areas.ts";
import { AreasService } from "@repo/services/areas-service";

const areasService = new AreasService();

// Validation schemas
const createAreaSchema = z.object({
  area: z.string().min(1, "Area name is required"),
  weight: z.number().default(0),
  featured: z.boolean().default(false),
  city_id: z.string().uuid("Invalid city ID format"),
  state_name: z.string().optional(),
  city_name: z.string().optional(),
  slug: z.string(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
        weight: z.number().default(0),
        isActive: z.boolean().default(true),
      })
    )
    .optional(),
  meta: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      metaUrl: z.string().optional(),
      metaImage: z.string().optional(),
    })
    .optional(),
});

const updateAreaSchema = z
  .object({
    area: z.string().min(1).optional(),
    weight: z.number().default(0),
    state_id: z.string().uuid().optional(),
    city_id: z.string().uuid().optional(),
    state_name: z.string().optional(),
    city_name: z.string().optional(),
    slug: z.string().optional(),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
          weight: z.number().default(0),
          isActive: z.boolean().default(true),
        })
      )
      .optional(),
    meta: z
      .object({
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        metaUrl: z.string().optional(),
        metaImage: z.string().optional(),
      })
      .optional(),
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
  searchByStateId: z.string().optional(),
  searchByCityId: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid area ID format"),
});

const routes = new Hono();
// Get all areas
const areas = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyAreasMapper)

  .get("/", optionalAuth, async (c) => {
    try {
      const result = await areasService.getAll();
      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error fetching areas:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })
  // Paginate areas
  .post("/paginate", zValidator("json", paginateSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const {
        pageNumber,
        perPage,
        searchKey,
        searchBy,
        orderBy,
        sortorder = "desc",
        searchByStateId,
        searchByCityId,
      } = requestData;

      const result = await areasService.paginate({
        pageNumber,
        perPage,
        searchKey,
        searchBy,
        orderBy,
        sortorder,
        searchByStateId,
        searchByCityId,
      });

      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error paginating areas:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })
  // Get area by ID
  .get("/:id", optionalAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const result = await areasService.getById(id);

      if (!result) {
        return c.json(
          { success: false, data: null, message: "Area not found" },
          404
        );
      }
      return c.json({ data: result }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            success: false,
            data: null,
            error: "Invalid area ID",
            details: error.errors,
          },
          400
        );
      }
      console.error("Error fetching area:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new area
  .post("/", requireAuth, zValidator("json", createAreaSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const authUser = c.get("authUser");

      const existingArea = await areasService.checkExisting(
        requestData.area,
        requestData.city_id
      );

      if (existingArea) {
        return c.json(
          {
            success: false,
            data: null,
            message: `Name '${requestData.area}' already taken.`,
          },
          409
        );
      }

      const result = await areasService.create(authUser.uid, {
        area: requestData.area,
        weight: requestData.weight?.toString() || "0",
        featured: requestData.featured,
        slug: requestData.slug,
        city_id: requestData.city_id,
        faqs: requestData.faqs,
        meta: requestData.meta,
      });

      if (!result) {
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to create area",
          },
          500
        );
      }
      return c.json({ data: result }, 201);
    } catch (error: any) {
      console.error("Error creating area:", error);
      return c.json(
        { success: false, data: null, message: "Failed to create area" },
        500
      );
    }
  })

  // Update area
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateAreaSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const result = await areasService.update(authUser.uid, id, {
          ...requestData,
          weight: requestData.weight?.toString(),
        });

        if (!result) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Area not found or update failed",
            },
            404
          );
        }
        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error updating area:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  // Delete area
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await areasService.delete(authUser.uid, id);

        return c.json(
          { success: true, message: "Area deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error("Error deleting area:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default areas;
export type AreasType = typeof areas;
