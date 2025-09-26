import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import { legacyAdminMapper } from "../middleware/mappers/admins.ts";
import { AdminsService } from "@repo/services/admins-service";

const routes = new Hono();
const adminsService = new AdminsService();

const createAdminSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required"),
  phoneNumber: z.string(),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]),
  alternateContact: z.string().optional(),
  addressDetails: z.any().optional(),
});

const updateAdminSchema = z
  .object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().optional(),
    email: z.string().email().optional(),
    phoneNumber: z.string().optional(),
    whatsappNumber: z.string().optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    alternateContact: z.string().optional(),
    addressDetails: z.any().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["firstName", "email", "phone"]).optional(),
  orderBy: z
    .enum(["firstName", "email", "phone", "createdAt", "updatedAt"])
    .optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid admin ID format"),
});

const admins = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyAdminMapper)

  // Get all admins
  .get("/", requireAuth, async (c) => {
    try {
      const results = await adminsService.getAll();
      return c.json({ success: true, data: results }, 200);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate admins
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

        const result = await adminsService.paginate({
          pageNumber,
          perPage,
          searchKey,
          searchBy,
          orderBy,
          sortorder,
        });

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Get admin by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const result = await adminsService.getById(id);

      if (!result) {
        return c.json(
          {
            success: false,
            data: null,
            message: "Admin not found",
          },
          404
        );
      }

      return c.json({ success: true, data: result }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { success: false, data: null, message: "Invalid admin ID format" },
          400
        );
      }
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new admin
  .post("/", requireAuth, zValidator("json", createAdminSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const authUser = c.get("authUser");

      const result = await adminsService.create(authUser.uid, requestData);

      if (!result) {
        return c.json(
          { success: false, data: null, message: "Failed to create admin" },
          500
        );
      }

      return c.json({ success: true, data: result }, 201);
    } catch (error: any) {
      return c.json(
        { success: false, data: null, message: "Failed to create admin" },
        500
      );
    }
  })

  // update admin
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateAdminSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const result = await adminsService.update(
          authUser.uid,
          id,
          requestData
        );

        if (!result) {
          return c.json(
            { success: false, data: null, message: "Failed to update admin" },
            500
          );
        }

        return c.json({ success: true, data: result }, 200);
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  )

  // Delete admin
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await adminsService.delete(authUser.uid, id);

        return c.json(
          { success: true, data: null, message: "Admin deleted successfully" },
          200
        );
      } catch (error: any) {
        return c.json(
          {
            success: false,
            data: null,
            message: error instanceof Error ? error.message : "Unknown error",
          },
          500
        );
      }
    }
  );

export default admins;
export type AdminsType = typeof admins;
