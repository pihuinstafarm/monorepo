import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.ts";
import { OwnersService } from "@repo/services/owners-service";

const routes = new Hono();

const createOwnerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required"),
  mobileNumber: z.string().min(10, "Valid mobileNumber number is required"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  alternatContact: z.string().optional(),
  addressDetails: z.any().optional(),
  bankDetails: z.any().optional(),
});

const updateOwnerSchema = z.object({
  firstName: z.string().min(1, "First name is required").optional(),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required").nullish(),
  mobileNumber: z
    .string()
    .min(10, "Valid mobileNumber number is required")
    .optional(),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  alternatContact: z.string().nullish(),
  addressDetails: z.any().optional(),
  bankDetails: z.any().optional(),
});

const paginationSchema = z.object({
  pageNumber: z.number().min(1).default(1),
  perPage: z.number().min(1).max(100).default(10),
  orderBy: z.string().default("created_at"),
  sortorder: z.enum(["asc", "desc"]).default("desc"),
  searchBy: z
    .enum(["firstName", "lastName", "email", "mobileNumber", "whatsappNumber"])
    .optional(),
  searchKey: z.string().nullish(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid owner ID format"),
});

// Get all owners
const owners = routes
  .get("/", requireAuth, async (c) => {
    try {
      const ownersData = await OwnersService.getAllOwners();
      return c.json({ data: ownersData }, 200);
    } catch (error: any) {
      console.error("Error fetching owners:", error);
      return c.json({ error: "Failed to fetch owners" }, 500);
    }
  })

  // Search and paginate owners
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const ownersList = await OwnersService.paginateOwners(requestData);
        return c.json({ data: ownersList }, 200);
      } catch (error: any) {
        console.error("Error paginating owners:", error);
        return c.json({ error: "Failed to paginate owners" }, 500);
      }
    }
  )

  // Get owner by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const owner = await OwnersService.getOwnerById(id);

      if (!owner) {
        return c.json(
          { success: false, data: null, message: "Owner not found" },
          404
        );
      }
      return c.json({ data: owner }, 200);
    } catch (error: any) {
      console.error("Error fetching owner:", error);
      return c.json({ error: "Failed to fetch owner" }, 500);
    }
  })

  // Create new owner
  .post("/", requireAuth, zValidator("json", createOwnerSchema), async (c) => {
    try {
      const data = c.req.valid("json");
      const authUser = c.get("authUser");
      const newUser = await OwnersService.createOwner(authUser.uid, data);

      if (!newUser) {
        return c.json(
          { success: false, data: null, message: "Failed to create owner" },
          500
        );
      }

      return c.json({ data: newUser }, 201);
    } catch (error: any) {
      console.error("Error creating owner:", error);
      return c.json({ error: "Failed to create owner" }, 500);
    }
  })

  .post("/fromcsv", requireAuth, async (c) => {
    try {
      const body = await c.req.json();
      const authUser = c.get("authUser");

      if (!body.owners || !Array.isArray(body.owners)) {
        return c.json({ error: "Invalid CSV data format" }, 400);
      }

      const results = await OwnersService.processOwnersFromCSV(
        authUser.uid,
        body.owners
      );

      return c.json(
        {
          success: true,
          message: `Successfully processed ${results.length} owners`,
          data: results,
        },
        201
      );
    } catch (error: any) {
      return c.json({ error: "Failed to process CSV data" }, 500);
    }
  })

  // Delete owner
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await OwnersService.deleteOwner(authUser.uid, id);

        return c.json(
          { success: true, message: "Owner deleted successfully" },
          200
        );
      } catch (error: any) {
        return c.json({ error: "Failed to delete owner" }, 500);
      }
    }
  )

  // Update owner (PATCH)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateOwnerSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const updatedUser = await OwnersService.updateOwner(
          authUser.uid,
          id,
          data
        );

        if (!updatedUser) {
          return c.json(
            { success: false, data: null, message: "Owner not found" },
            404
          );
        }

        return c.json({ data: updatedUser }, 200);
      } catch (error: any) {
        console.error("Error updating owner:", error);
        return c.json({ error: "Failed to update owner" }, 500);
      }
    }
  );

export default owners;
export type OwnersType = typeof owners;
