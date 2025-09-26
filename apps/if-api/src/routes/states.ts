import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth, optionalAuth } from "../middleware/auth.ts";
import { StatesService } from "@repo/services/states-service";

const routes = new Hono();

const createStateSchema = z.object({
  state: z.string().min(1, "State name is required"),
  weight: z.number().default(0),
  featured: z.boolean().default(false),
});

const updateStateSchema = z
  .object({
    state: z.string().min(1).optional(),
    weight: z.number().optional(),
    featured: z.boolean().optional(),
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
  LastDocument: z.any().optional(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid state ID format"),
});

const states = routes
  .get("/", optionalAuth, async (c) => {
    try {
      const result = await StatesService.getAllStates();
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
        const requestData = c.req.valid("json");
        const result = await StatesService.paginateStates(requestData);
        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  .get("/:id", optionalAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = idParamSchema.parse({ id: c.req.param("id") });
      const result = await StatesService.getStateById(id);

      if (!result) {
        return c.json(null, 404);
      }

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { success: false, data: null, message: "Invalid state ID format" },
          400
        );
      }
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })
  .post("/", requireAuth, zValidator("json", createStateSchema), async (c) => {
    try {
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      const newState = await StatesService.createState(authUser.uid, data);

      if (!newState) {
        return c.json(
          { success: false, data: null, message: "Failed to create state" },
          500
        );
      }

      return c.json({ success: true, data: newState }, 201);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: "Failed to create state" },
        500
      );
    }
  })
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateStateSchema),
    async (c) => {
      try {
        const id = c.req.param("id");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const updatedState = await StatesService.updateState(
          authUser.uid,
          id,
          data
        );

        if (!updatedState) {
          return c.json(
            { success: false, data: null, message: "State not found" },
            404
          );
        }

        return c.json({ success: true, data: updatedState }, 200);
      } catch (error: any) {
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const id = c.req.param("id");
        await StatesService.deleteState(c.get("authUser").uid, id);

        return c.json(
          { success: true, data: null, message: "State deleted successfully" },
          200
        );
      } catch (error: any) {
        if (error instanceof z.ZodError) {
          return c.json(
            { success: false, data: null, message: "Invalid state ID format" },
            400
          );
        }
        return c.json(
          { success: false, data: null, message: "Failed to delete state" },
          500
        );
      }
    }
  );

export default states;
export type StatesType = typeof states;
