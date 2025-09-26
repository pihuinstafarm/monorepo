import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, asc, desc, or, like, and } from "@repo/db/drizzle-orm";
import { requireAuth, requireUserAuth } from "../middleware/auth.ts";
import { requireLegacyUserAuth } from "../middleware/user-legacy-auth.ts";
import { legacyEnquiryMapper } from "../middleware/mappers/enquiries.ts";
import { listingService } from "@repo/services/listing-service";
import { optionalAuth } from "../middleware/auth.ts";

const routes = new Hono();

const allowedStatus = [
  "pending",
  "in_progress",
  "resolved",
  "closed",
  "spam",
] as const;


const logSearchQuerySchema = z.object({
  location: z.string().optional(),
  guestCount: z.number().min(0).optional(),
  // TODO: Add other parameters when available from frontend
  // budgetMin: z.number().min(0).optional(),
  // budgetMax: z.number().min(0).optional(),
});

// Schema for ViewEnquiry creation (Task 3)
const createViewEnquirySchema = z.object({
  propertyId: z.string().uuid(),
  eventType: z.enum(["VIEW_PROPERTY", "LIKE", "SHARE", "CONTACT_CLICK"]),
  eventMetadata: z.record(z.any()).optional(),
});

// Schema for ContactEnquiry creation (Task 4)
const createContactEnquirySchema = z.object({
  propertyId: z.string().uuid(),
  guestSize: z.number().min(1),
  gatheringType: z.enum(["Friends", "Wedding", "Corporate", "Family"]),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
});

// Route to create ViewEnquiry (Task 3 - Property click tracking)
const enquiries = routes
  .post(
    "/view-enquiry",
    optionalAuth, // Allow both logged-in and anonymous users
    zValidator("json", createViewEnquirySchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser"); // May be null for anonymous users

        const viewEnquiry = await listingService.createViewEnquiry({
          listingUserId: authUser?.uid, // Will use demo user id if null
          propertyId: data.propertyId,
          eventType: data.eventType,
          eventMetadata: data.eventMetadata,
        });

        return c.json({
          success: true,
          data: viewEnquiry,
          message: "View enquiry created successfully"
        });
      } catch (error: any) {
        console.error("Error creating view enquiry:", error);
        return c.json({
          success: false,
          error: "Failed to create view enquiry",
          message: error?.message || "Unknown error"
        }, 500);
      }
    }
  )

  // Route to create ContactEnquiry (Task 4 - Contact property tracking)
  .post(
    "/contact-enquiry",
    requireUserAuth, // Require authentication for contact enquiries
    zValidator("json", createContactEnquirySchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const userAuth = c.get("userAuth");

        // Validate that checkout date is after checkin date
        if (new Date(data.checkOutDate) <= new Date(data.checkInDate)) {
          return c.json({
            success: false,
            error: "Check-out date must be after check-in date"
          }, 400);
        }

        const contactEnquiry = await listingService.createContactEnquiry({
          listingUserId: userAuth.uid,
          propertyId: data.propertyId,
          guestSize: data.guestSize,
          gatheringType: data.gatheringType,
          checkInDate: data.checkInDate,
          checkOutDate: data.checkOutDate,
        });

        return c.json({
          success: true,
          data: contactEnquiry,
          message: "Contact enquiry created successfully"
        });
      } catch (error: any) {
        console.error("Error creating contact enquiry:", error);
        return c.json({
          success: false,
          error: "Failed to create contact enquiry",
          message: error?.message || "Unknown error"
        }, 500);
      }
    }
  )

  .post(
    "/search-enquiry",
    optionalAuth,
    zValidator("json", logSearchQuerySchema),
    async (c) => {
      try {
        const { location, guestCount } = c.req.valid("json");
        const authUser = c.get("authUser");

        // Only log if we have search parameters
        if (!location && !guestCount) {
          return c.json(
            {
              success: false,
              data: null,
              message: "No search parameters provided"
            },
            400
          );
        }

        const searchQuery = await listingService.createSearchQuery({
          listingUserId: authUser?.uid || undefined, // undefined if user not logged in
          location: location || undefined,
          guestCount: guestCount || undefined,
        });

        // For anonymous users, searchQuery will be null (which is expected)
        // if (!searchQuery && !authUser) {
        //   return c.json(
        //     {
        //       success: true,
        //       data: { searchQueryId: null },
        //       message: "Search parameters received (not logged for anonymous user)",
        //     },
        //     200
        //   );
        // }

        // For logged-in users, searchQuery should exist
        if (!searchQuery && authUser) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to create search query",
            },
            500
          );
        }

        return c.json(
          {
            success: true,
            data: { searchQueryId: searchQuery?.id || null },
            message: "Search query logged successfully",
          },
          200
        );
      } catch (error: any) {
        console.error("Failed to log search query:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to log search query",
          },
          500
        );
      }
    }
  )

  // Update search query with results count (called after search is performed)
  .patch(
    "/search-enquiry/:id/results",
    zValidator("param", z.object({ id: z.string().uuid() })),
    zValidator("json", z.object({ totalResults: z.number().min(0) })),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const { totalResults } = c.req.valid("json");

        const updatedQuery = await listingService.updateSearchQueryResults(id, totalResults);

        if (!updatedQuery) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Search query not found"
            },
            404
          );
        }

        return c.json(
          {
            success: true,
            data: updatedQuery,
            message: "Search query results updated successfully",
          },
          200
        );
      } catch (error: any) {
        console.error("Failed to update search query results:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to update search query results",
          },
          500
        );
      }
    }
  );

export default enquiries;
