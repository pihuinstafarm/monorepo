import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import { requireAuth } from "../middleware/auth";

const route = new Hono();

// Validation schemas
const createArchiveBookingSchema = z.object({
  propertyId: z.string(),
  userId: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.number(),
  totalAmount: z.number(),
  status: z.string(),
  notes: z.string().optional(),
});

const updateArchiveBookingSchema = createArchiveBookingSchema.partial();

const paginationSchema = z.object({
  page: z.number().default(1),
  limit: z.number().default(10),
  search: z.string().optional(),
});

// Get all archive bookings
route.get("/", requireAuth, async (c) => {
  try {
    const result = await db.select().from(s.archiveBookings);
    return c.json({ data: result });
  } catch (error) {
    return c.json({ error: "Failed to fetch archive bookings" }, 500);
  }
});

// Get archive bookings by property ID
route.get("/by-property/:id", async (c) => {
  try {
    const propertyId = c.req.param("id");
    const result = await db
      .select()
      .from(s.archiveBookings)
      .where(eq(s.archiveBookings.propertyId, propertyId));

    if (result.length === 0) {
      return c.json(
        { error: "No archive bookings found for this property" },
        404
      );
    }

    return c.json({ data: result });
  } catch (error) {
    return c.json(
      { error: "Failed to fetch archive bookings by property" },
      500
    );
  }
});

// Search and paginate archive bookings
route.post(
  "/paginate",
  requireAuth,
  zValidator("json", paginationSchema),
  async (c) => {
    try {
      const { page, limit, search } = c.req.valid("json");
      const offset = (page - 1) * limit;

      // For now, simple pagination without search
      // TODO: Implement search functionality when schema supports it
      const result = await db
        .select()
        .from(s.archiveBookings)
        .limit(limit)
        .offset(offset);

      return c.json({
        data: result,
        pagination: {
          page,
          limit,
          hasMore: result.length === limit,
        },
      });
    } catch (error) {
      return c.json({ error: "Failed to paginate archive bookings" }, 500);
    }
  }
);

// Get archive booking by ID
route.get("/:id", requireAuth, async (c) => {
  try {
    const id = c.req.param("id");
    const result = await db
      .select()
      .from(s.archiveBookings)
      .where(eq(s.archiveBookings.id, id))
      .limit(1);

    if (result.length === 0) {
      return c.json({ error: "Archive booking not found" }, 404);
    }

    return c.json({ data: result }[0]);
  } catch (error) {
    return c.json({ error: "Failed to fetch archive booking" }, 500);
  }
});

// Create new archive booking
route.post(
  "/",
  requireAuth,
  zValidator("json", createArchiveBookingSchema),
  async (c) => {
    try {
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      const result = await db
        .insert(s.archiveBookings)
        .values({
          ...data,
          createdBy: authUser.uid,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      return c.json({ data: result }[0], 201);
    } catch (error) {
      return c.json({ error: "Failed to create archive booking" }, 409);
    }
  }
);

// Delete archive booking
route.delete("/:id", requireAuth, async (c) => {
  try {
    const id = c.req.param("id");
    const authUser = c.get("authUser");

    const result = await db
      .delete(s.archiveBookings)
      .where(eq(s.archiveBookings.id, id))
      .returning();

    if (result.length === 0) {
      return c.json({ error: "Archive booking not found" }, 404);
    }

    return c.json(
      {
        message: "Archive booking deleted successfully",
        deletedBy: authUser.uid,
      },
      201
    );
  } catch (error) {
    return c.json({ error: "Failed to delete archive booking" }, 500);
  }
});

// Update archive booking (PATCH)
route.patch(
  "/:id",
  requireAuth,
  zValidator("json", updateArchiveBookingSchema),
  async (c) => {
    try {
      const id = c.req.param("id");
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      // Check if archive booking exists
      const existing = await db
        .select()
        .from(s.archiveBookings)
        .where(eq(s.archiveBookings.id, id))
        .limit(1);

      if (existing.length === 0) {
        return c.json({ error: "Archive booking not found" }, 404);
      }

      const result = await db
        .update(s.archiveBookings)
        .set({
          ...data,
          updatedBy: authUser.uid,
          updatedAt: new Date(),
        })
        .where(eq(s.archiveBookings.id, id))
        .returning();

      return c.json({ data: result }[0]);
    } catch (error) {
      return c.json({ error: "Failed to update archive booking" }, 500);
    }
  }
);

// Replace archive booking (PUT)
route.put(
  "/:id",
  requireAuth,
  zValidator("json", createArchiveBookingSchema),
  async (c) => {
    try {
      const id = c.req.param("id");
      const data = c.req.valid("json");

      const result = await db
        .update(s.archiveBookings)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(s.archiveBookings.id, id))
        .returning();

      if (result.length === 0) {
        return c.json({ error: "Archive booking not found" }, 404);
      }

      return c.json({ data: result }[0]);
    } catch (error) {
      return c.json({ error: "Failed to replace archive booking" }, 500);
    }
  }
);

export default route;
