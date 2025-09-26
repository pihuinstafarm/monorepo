import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { optionalAuth, requireAuth } from "../middleware/auth.ts";
import { AmenitiesService } from "@repo/services/amenities-service";

const routes = new Hono();
const amenitiesService = new AmenitiesService();

const createAmenitySchema = z.object({
  name: z.string().min(1, "Name is required"),
  icon: z.string(),
  type: z.enum(["amenities", "activities"]).optional().default("amenities"),
});

const updateAmenitySchema = z
  .object({
    name: z.string().min(1).optional(),
    icon: z.string().min(1).optional(),
    type: z.enum(["amenities", "activities"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.string().nullish(),
  orderBy: z.enum(["name", "icon", "createdAt", "updatedAt"]).optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
  type: z.enum(["amenities", "activities"]).optional().default("amenities"),
});

// add param-validator for ID
const idParamSchema = z.object({
  id: z.string().uuid("Invalid amenity ID format"),
});

const querySchema = z.object({
  type: z.enum(["amenities", "activities"]).optional().default("amenities"),
});

const amenities = routes
  .get("/", optionalAuth, zValidator("query", querySchema), async (c) => {
    try {
      const { type } = c.req.valid("query");
      const result = await amenitiesService.getAll(type);
      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error fetching items:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate amenities/activities
  .post(
    "/paginate",
    optionalAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const {
          pageNumber,
          perPage,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
          type = "amenities",
        } = requestData;

        const result = await amenitiesService.paginate(type, {
          pageNumber,
          perPage,
          searchKey,
          searchBy,
          orderBy,
          sortorder,
        });

        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error paginating items:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Get amenity/activity by ID
  .get(
    "/:id",
    optionalAuth,
    zValidator("param", idParamSchema),
    zValidator("query", querySchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const { type } = c.req.valid("query");
        const result = await amenitiesService.getById(type, id);

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Amenity not found" },
            404
          );
        }
        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error fetching item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  .post(
    "/",
    requireAuth,
    zValidator("json", createAmenitySchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");
        const { type = "amenities" } = requestData;

        const result = await amenitiesService.create(
          type,
          authUser.uid,
          requestData
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to create item" },
            500
          );
        }
        return c.json({ data: result }, 201);
      } catch (error: any) {
        console.error("Error creating item:", error);
        return c.json(
          { success: false, data: null, message: "Failed to create item" },
          500
        );
      }
    }
  )

  // Update amenity/activity
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateAmenitySchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");
        const type =
          requestData.type ||
          (c.req.query("type") as "amenities" | "activities") ||
          "amenities";

        const result = await amenitiesService.update(
          type,
          authUser.uid,
          id,
          requestData
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to update item" },
            500
          );
        }

        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error updating item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  // Delete amenity/activity - auto-detects type
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("query", querySchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        const { type } = c.req.valid("query");

        await amenitiesService.delete(type, authUser.uid, id);

        return c.json(
          {
            success: true,
            data: null,
            message: "Amenity deleted successfully",
          },
          200
        );
      } catch (error: any) {
        console.error("Error deleting item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default amenities;
export type AmenitiesType = typeof amenities;
