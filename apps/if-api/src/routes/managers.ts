import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import { ManagersService } from "@repo/services/managers-service";

const createManagerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required").optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female"]),
  alternateContact: z.string().optional(),
  addressDetails: z.any().optional(),
});

const updateManagerSchema = createManagerSchema.partial();

const paginationSchema = z.object({
  pageNumber: z.number().min(1).default(1),
  perPage: z.number().min(1).max(100).default(10),
  orderBy: z.string().default("created_at"),
  sortorder: z.enum(["asc", "desc"]).default("desc"),
  searchBy: z
    .enum(["firstName", "lastName", "email", "mobileNumber"])
    .optional(),
  searchKey: z.string().nullish(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid manager ID format"),
});

const routes = new Hono();

const managers = routes
  .get("/", requireAuth, async (c) => {
    try {
      const managersData = await ManagersService.getAllManagers();
      return c.json({ data: managersData }, 200);
    } catch (error: any) {
      console.error(error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch managers" },
        500
      );
    }
  })

  // Paginate/search managers
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const managersList =
          await ManagersService.paginateManagers(requestData);
        return c.json({ data: managersList }, 200);
      } catch (error: any) {
        console.error(error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to paginate managers",
          },
          500
        );
      }
    }
  )

  // Get manager by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const manager = await ManagersService.getManagerById(id);

      if (!manager) {
        return c.json(
          { success: false, data: null, message: "Manager not found" },
          404
        );
      }

      return c.json({ data: manager }, 200);
    } catch (error: any) {
      console.error(error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch manager" },
        500
      );
    }
  })

  // Create new manager
  .post(
    "/",
    requireAuth,
    zValidator("json", createManagerSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const newUser = await ManagersService.createManager(authUser.uid, data);
        return c.json({ data: newUser }, 201);
      } catch (error: any) {
        console.error(error);
        return c.json(
          { success: false, data: null, message: "Failed to create manager" },
          500
        );
      }
    }
  )

  // Delete manager
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        await ManagersService.deleteManager(authUser.uid, id);

        return c.json(
          { success: true, message: "Manager deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error(error);
        return c.json(
          { success: false, data: null, message: "Failed to delete manager" },
          500
        );
      }
    }
  )

  // Update manager (PATCH)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateManagerSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const updatedUser = await ManagersService.updateManager(
          authUser.uid,
          id,
          data
        );

        if (!updatedUser) {
          return c.json(
            { success: false, data: null, message: "Manager not found" },
            404
          );
        }

        return c.json({ data: updatedUser }, 200);
      } catch (error: any) {
        console.error(error);
        return c.json(
          { success: false, data: null, message: "Failed to update manager" },
          500
        );
      }
    }
  );

export default managers;
export type ManagersType = typeof managers;
