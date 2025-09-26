import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import {
  eq,
  desc,
  asc,
  and,
  or,
  sql,
  count,
  ilike,
} from "@repo/db/drizzle-orm";
import { z } from "zod";
import { requireAuth, requireUserAuth } from "../middleware/auth.ts";
import { zValidator } from "@hono/zod-validator";

// Validation schemas
const createReviewSchema = z.object({
  propertyId: z.string().uuid(),
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  stayDuration: z.number().int().min(1).optional(),
});

const updateReviewSchema = createReviewSchema.partial();

const paginationSchema = z.object({
  pageNumber: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["propertyName", "userName", "rating"]).optional(),
  orderBy: z.enum(["createdAt", "rating", "propertyName"]).default("createdAt"),
  orderDirection: z.enum(["asc", "desc"]).default("desc"),
  propertyId: z.string().uuid().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid(),
});
const routes = new Hono();
const reviews = routes
  // Get all reviews with pagination (admin only)
  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select({
          id: s.reviews.id,
          propertyId: s.reviews.propertyId,
          bookingId: s.reviews.bookingId,
          customerId: s.reviews.customerId,
          rating: s.reviews.rating,
          comment: s.reviews.comment,
          isVerified: s.reviews.isVerified,
          stayDuration: s.reviews.stayDuration,
          createdAt: s.reviews.createdAt,
          propertyName: s.properties.propertyName,
          userFirstName: s.customers.firstName,
          userLastName: s.customers.lastName,
        })
        .from(s.reviews)
        .innerJoin(s.properties, eq(s.reviews.propertyId, s.properties.id))
        .innerJoin(s.customers, eq(s.reviews.customerId, s.customers.id))
        .orderBy(desc(s.reviews.createdAt));

      return c.json({ success: true, data: result }, 200);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch reviews" },
        500
      );
    }
  })
  // Paginate reviews with search (admin only)
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      const {
        pageNumber,
        perPage,
        searchKey,
        searchBy,
        orderBy,
        orderDirection,
        propertyId,
      } = c.req.valid("json");
      try {
        const offset = (pageNumber - 1) * perPage;

        let query = db
          .select({
            id: s.reviews.id,
            propertyId: s.reviews.propertyId,
            bookingId: s.reviews.bookingId,
            customerId: s.reviews.customerId,
            rating: s.reviews.rating,
            comment: s.reviews.comment,
            isVerified: s.reviews.isVerified,
            stayDuration: s.reviews.stayDuration,
            createdAt: s.reviews.createdAt,
            propertyName: s.properties.propertyName,
            userFirstName: s.customers.firstName,
            userLastName: s.customers.lastName,
          })
          .from(s.reviews)
          .innerJoin(s.properties, eq(s.reviews.propertyId, s.properties.id))
          .innerJoin(s.customers, eq(s.reviews.customerId, s.customers.id))
          .$dynamic();

        // Add search functionality
        if (searchKey && searchBy) {
          const searchTerm = `%${searchKey}%`;
          switch (searchBy) {
            case "propertyName":
              query = query.where(ilike(s.properties.propertyName, searchTerm));
              break;
            case "userName":
              query = query.where(
                or(
                  ilike(s.customers.firstName, searchTerm),
                  ilike(s.customers.lastName, searchTerm)
                )
              );
              break;
            case "rating":
              const ratingNum = parseInt(searchKey);
              if (!isNaN(ratingNum) && ratingNum >= 1 && ratingNum <= 5) {
                query = query.where(eq(s.reviews.rating, ratingNum));
              }
              break;
          }
        }

        // Add property filter
        if (propertyId) {
          query = query.where(eq(s.reviews.propertyId, propertyId));
        }

        // Add ordering
        let orderColumn;
        switch (orderBy) {
          case "rating":
            orderColumn = s.reviews.rating;
            break;
          case "propertyName":
            orderColumn = s.properties.propertyName;
            break;
          default:
            orderColumn = s.reviews.createdAt;
        }

        if (orderDirection === "asc") {
          query = query.orderBy(asc(orderColumn));
        } else {
          query = query.orderBy(desc(orderColumn));
        }

        const result = await query.limit(perPage).offset(offset);

        return c.json({ success: true, data: result }, 200);
      } catch (error) {
        console.error("Error paginating reviews:", error);
        return c.json(
          { success: false, data: null, message: "Failed to paginate reviews" },
          500
        );
      }
    }
  )
  // Get review by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    const { id } = c.req.valid("param");

    try {
      const [result] = await db
        .select({
          id: s.reviews.id,
          propertyId: s.reviews.propertyId,
          bookingId: s.reviews.bookingId,
          customerId: s.reviews.customerId,
          rating: s.reviews.rating,
          comment: s.reviews.comment,
          isVerified: s.reviews.isVerified,
          stayDuration: s.reviews.stayDuration,
          createdAt: s.reviews.createdAt,
          updatedAt: s.reviews.updatedAt,
          propertyName: s.properties.propertyName,
          userFirstName: s.customers.firstName,
          userLastName: s.customers.lastName,
        })
        .from(s.reviews)
        .innerJoin(s.properties, eq(s.reviews.propertyId, s.properties.id))
        .innerJoin(s.customers, eq(s.reviews.customerId, s.customers.id))
        .where(eq(s.reviews.id, id))
        .limit(1);

      if (!result) {
        return c.json(
          { success: false, data: null, message: "Review not found" },
          404
        );
      }

      return c.json({ success: true, data: result }, 200);
    } catch (error) {
      console.error("Error fetching review:", error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch review" },
        500
      );
    }
  })
  // Get reviews for a property
  .get(
    "/property/:propertyId",
    zValidator("param", z.object({ propertyId: z.string().uuid() })),
    async (c) => {
      const { propertyId } = c.req.valid("param");

      try {
        const result = await db
          .select({
            id: s.reviews.id,
            rating: s.reviews.rating,
            comment: s.reviews.comment,
            isVerified: s.reviews.isVerified,
            stayDuration: s.reviews.stayDuration,
            createdAt: s.reviews.createdAt,
            userFirstName: s.customers.firstName,
            userLastName: s.customers.lastName,
          })
          .from(s.reviews)
          .innerJoin(s.customers, eq(s.reviews.customerId, s.customers.id))
          .where(eq(s.reviews.propertyId, propertyId))
          .orderBy(desc(s.reviews.createdAt));

        return c.json({ success: true, data: result }, 200);
      } catch (error) {
        console.error("Error fetching property reviews:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to fetch property reviews",
          },
          500
        );
      }
    }
  )
  // Create a new review (user authenticated)
  .post(
    "/add",
    requireUserAuth,
    zValidator("json", createReviewSchema),
    async (c) => {
      const { propertyId, bookingId, rating, comment, stayDuration } =
        c.req.valid("json");
      try {
        const user = c.get("userAuth");
        if (!user) {
          return c.json(
            { success: false, data: null, message: "User not authenticated" },
            401
          );
        }

        // Check if user already reviewed this booking
        const existingReview = await db
          .select()
          .from(s.reviews)
          .where(
            and(
              eq(s.reviews.bookingId, bookingId),
              eq(s.reviews.customerId, user.uid)
            )
          )
          .limit(1);

        if (existingReview.length > 0) {
          return c.json(
            { error: "Review already exists for this booking" },
            409
          );
        }

        const booking = await db
          .select()
          .from(s.bookings)
          .innerJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
          .where(
            and(
              eq(s.bookings.id, bookingId),
              eq(s.bookings.propertyId, propertyId)
            )
          )
          .limit(1);

        if (booking.length === 0) {
          return c.json({ error: "Booking not found or unauthorized" }, 404);
        }

        // Create the review
        const [newReview] = await db.insertAsUser(user.uid, s.reviews, {
          propertyId,
          bookingId,
          customerId: user.uid,
          rating,
          comment,
          stayDuration,
          isVerified: false,
        });
        return c.json({ success: true, data: newReview }, 201);
      } catch (error) {
        console.error("Error creating review:", error);
        return c.json(
          { success: false, data: null, message: "Failed to create review" },
          500
        );
      }
    }
  )
  // Update review (admin only)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateReviewSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const updateData = c.req.valid("json");
      try {
        const admin = c.get("authUser");
        if (!admin) {
          return c.json(
            { success: false, data: null, message: "Admin not authenticated" },
            401
          );
        }

        // Check if review exists
        const existingReview = await db
          .select()
          .from(s.reviews)
          .where(eq(s.reviews.id, id))
          .limit(1);

        if (existingReview.length === 0) {
          return c.json(
            { success: false, data: null, message: "Review not found" },
            404
          );
        }

        const [updated] = await db.updateAsAdmin(
          admin.uid,
          s.reviews,
          updateData,
          eq(s.reviews.id, id)
        );

        if (!updated) {
          return c.json(
            { success: false, data: null, message: "Failed to update review" },
            500
          );
        }
        return c.json({ success: true, data: updated }, 200);
      } catch (error) {
        console.error("Error updating review:", error);
        return c.json(
          { success: false, data: null, message: "Failed to update review" },
          500
        );
      }
    }
  )
  // Delete review (admin only)
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      const { id } = c.req.valid("param");

      try {
        const admin = c.get("authUser");
        if (!admin) {
          return c.json(
            { success: false, data: null, message: "Admin not authenticated" },
            401
          );
        }

        await db.deleteAsAdmin(admin.uid, s.reviews, eq(s.reviews.id, id));
        return c.json(
          { success: true, data: null, message: "Review deleted successfully" },
          200
        );
      } catch (error) {
        console.error("Error deleting review:", error);
        return c.json(
          { success: false, data: null, message: "Failed to delete review" },
          500
        );
      }
    }
  )
  // Verify/unverify review (admin only)
  .patch(
    "/:id/verify",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", z.object({ isVerified: z.boolean() })),
    async (c) => {
      const { id } = c.req.valid("param");
      const { isVerified } = c.req.valid("json");
      try {
        const admin = c.get("authUser");
        if (!admin) {
          return c.json(
            { success: false, data: null, message: "Admin not authenticated" },
            401
          );
        }

        const result = await db.updateAsAdmin(
          admin.uid,
          s.reviews,
          {
            isVerified,
          },
          eq(s.reviews.id, id)
        );

        const [verified] = result;
        if (!verified) {
          return c.json(
            { success: false, data: null, message: "Review not found" },
            404
          );
        }

        return c.json({ success: true, data: verified }, 200);
      } catch (error) {
        console.error("Error verifying review:", error);
        return c.json(
          { success: false, data: null, message: "Failed to verify review" },
          500
        );
      }
    }
  );

export default reviews;
