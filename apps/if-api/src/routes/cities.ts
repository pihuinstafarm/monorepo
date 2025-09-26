import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth, optionalAuth } from "../middleware/auth.ts";
import { legacyCitiesMapper } from "../middleware/mappers/cities.ts";
import { CitiesService } from "@repo/services/cities-service";

const routes = new Hono();

// Validation schemas
const createCitySchema = z.object({
  city: z.string().min(1, "City name is required"),
  weight: z.number().default(0),
  featured: z.boolean().default(false),
  stateId: z.string().uuid("Invalid state ID format"),
  slug: z.string().optional(),
});

const updateCitySchema = z
  .object({
    city: z.string().min(1).optional(),
    weight: z.number().optional(),
    featured: z.boolean().optional(),
    stateId: z.string().uuid().optional(),
    slug: z.string().optional(),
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
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid city ID format"),
});

const cities = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyCitiesMapper)

  .get("/", optionalAuth, async (c) => {
    try {
      const result = await CitiesService.getAllCities();
      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error fetching cities:", error);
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
        const requestData = c.req.valid("json");
        const result = await CitiesService.paginateCities(requestData);
        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error paginating cities:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Get city by ID
  .get("/:id", optionalAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const city = await CitiesService.getCityById(id);

      if (!city) {
        return c.json(
          { success: false, data: null, message: "City not found" },
          404
        );
      }

      return c.json({ data: city }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            success: false,
            error: "Invalid city ID format",
            details: error.errors,
          },
          400
        );
      }
      console.error("Error fetching city:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new city
  .post("/", requireAuth, zValidator("json", createCitySchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const authUser = c.get("authUser");

      const cityExists = await CitiesService.checkCityExists(
        requestData.city,
        requestData.stateId
      );

      if (cityExists) {
        return c.json(
          {
            success: false,
            data: null,
            message: `Name '${requestData.city}' already taken.`,
          },
          409
        );
      }

      const result = await CitiesService.createCity(authUser.uid, requestData);

      if (!result) {
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to create city",
          },
          500
        );
      }

      return c.json({ data: result }, 201);
    } catch (error: any) {
      console.error("Error creating city:", error);
      return c.json(
        { success: false, data: null, message: "Failed to create city" },
        500
      );
    }
  })

  // Update city
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCitySchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        // check existence
        const cityExists = await CitiesService.checkCityExistsById(id);
        if (!cityExists) {
          return c.json(
            { success: false, data: null, message: "City not found" },
            404
          );
        }

        const result = await CitiesService.updateCity(
          authUser.uid,
          id,
          requestData
        );

        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error updating city:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Delete city
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        // check existence
        const cityExists = await CitiesService.checkCityExistsById(id);
        if (!cityExists) {
          return c.json(
            { success: false, data: null, message: "City not found" },
            404
          );
        }

        const isInUse = await CitiesService.checkCityInUse(id);
        if (isInUse) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Cannot delete city; in use",
            },
            400
          );
        }

        await CitiesService.deleteCity(authUser.uid, id);
        return c.json(
          { success: true, message: "City deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error("Error deleting city:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default cities;
export type CitiesType = typeof cities;
