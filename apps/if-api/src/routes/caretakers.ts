import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.ts";
import { CaretakersService } from "@repo/services/caretakers-service";

const routes = new Hono();

const createCaretakerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email is required").optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  whatsappNumber: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]),
  alternateContact: z.string().optional(),
  addressDetails: z.array(z.any()).default([]),
});

const updateCaretakerSchema = createCaretakerSchema.partial();

const paginationSchema = z.object({
  pageNumber: z.number().min(1).default(1),
  perPage: z.number().min(1).max(100).default(10),
  orderBy: z.string().default("created_at"),
  sortorder: z.enum(["asc", "desc"]).default("desc"),
  searchBy: z.enum(["first_name", "last_name", "email", "phone"]).optional(),
  searchKey: z.string().nullish(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid caretaker ID format"),
});

const caretakers = routes
  // Get all caretakers
  .get("/", requireAuth, async (c) => {
    try {
      const caretakersData = await CaretakersService.getAllCaretakers();
      return c.json({ data: caretakersData }, 200);
    } catch (error) {
      return c.json(
        { success: false, data: null, message: "Failed to fetch caretakers" },
        500
      );
    }
  })

  // Search and paginate caretakers
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const caretakersList =
          await CaretakersService.paginateCaretakers(requestData);
        return c.json({ data: caretakersList }, 200);
      } catch (error) {
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to paginate caretakers",
          },
          500
        );
      }
    }
  )

  // Get caretaker by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const caretaker = await CaretakersService.getCaretakerById(id);

      if (!caretaker) {
        return c.json(
          { success: false, data: null, message: "Caretaker not found" },
          404
        );
      }

      return c.json({ data: caretaker }, 200);
    } catch (error) {
      console.error("Error fetching caretaker:", error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch caretaker" },
        500
      );
    }
  })

  // Create new caretaker
  .post(
    "/",
    requireAuth,
    zValidator("json", createCaretakerSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const newUser = await CaretakersService.createCaretaker(
          authUser.uid,
          data
        );

        if (!newUser) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to create caretaker",
            },
            500
          );
        }

        return c.json({ data: newUser }, 201);
      } catch {
        return c.json(
          { success: false, data: null, message: "Failed to create caretaker" },
          500
        );
      }
    }
  )

  // Delete caretaker
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        await CaretakersService.deleteCaretaker(authUser.uid, id);

        return c.json(
          { success: true, message: "Caretaker deleted successfully" },
          200
        );
      } catch (error) {
        console.error("Error deleting caretaker:", error);
        return c.json(
          { success: false, data: null, message: "Failed to delete caretaker" },
          500
        );
      }
    }
  )

  // Update caretaker (PATCH)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCaretakerSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const updatedUser = await CaretakersService.updateCaretaker(
          authUser.uid,
          id,
          data
        );

        if (!updatedUser) {
          return c.json(
            { success: false, data: null, message: "Caretaker not found" },
            404
          );
        }

        return c.json({ data: updatedUser }, 200);
      } catch {
        return c.json(
          { success: false, data: null, message: "Failed to update caretaker" },
          500
        );
      }
    }
  );

export default caretakers;
export type CareTakerType = typeof caretakers;
