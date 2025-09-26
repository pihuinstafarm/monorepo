import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, and, ilike } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.ts";
import { zValidator } from "@hono/zod-validator";

const routes = new Hono();

const couponSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  code: z.string().min(1).toUpperCase(),
  discountPercentage: z.number().min(0).max(100).optional(),
  flatDiscount: z.number().int().min(0).optional(),
  minBookingAmount: z.number().int().min(0),
  maxDiscountAmount: z.number().int().min(0),
  expiryDate: z.string().optional(),
  applicableDays: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  maxUses: z.number().int().min(0).default(0),
  usedCount: z.number().int().min(0).default(0),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

const createCouponSchema = couponSchema.refine(
  (data) =>
    data.discountPercentage !== undefined || data.flatDiscount !== undefined,
  {
    message: "Either discount percentage or flat discount must be provided",
    path: ["discountPercentage"],
  }
);

const updateCouponSchema = couponSchema.partial();

const paginationSchema = z.object({
  pageNumber: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name", "code"]).optional(),
  orderBy: z.enum(["createdAt", "name", "code"]).default("createdAt"),
  orderDirection: z.enum(["asc", "desc"]).default("desc"),
  isActive: z.boolean().optional(),
});

const idParamSchema = z.object({ id: z.string().uuid() });
const couponCodeParamSchema = z.object({
  coupon_code: z.string().min(1),
  minBookingAmount: z.number().int().min(0).optional(),
});

// Get all coupons (admin only)
const coupons = routes
  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.coupons)
        .orderBy(desc(s.coupons.createdAt))
        .execute();
      return c.json({ data: result }, 200);
    } catch (error) {
      return c.json({ error: "Failed to fetch coupons" }, 500);
    }
  })

  // Validate coupon code (public)
  .get(
    "/validate/:coupon_code",
    zValidator("param", couponCodeParamSchema),
    async (c) => {
      try {
        const { coupon_code, minBookingAmount } = c.req.valid("param");
        const results = await db
          .select({
            coupon: s.coupons,
            property: s.properties,
          })
          .from(s.coupons)
          .where(
            and(eq(s.coupons.code, coupon_code), eq(s.coupons.isActive, true))
          )
          .leftJoin(
            s.propertyCoupons,
            eq(s.propertyCoupons.couponId, s.coupons.id)
          )
          .leftJoin(
            s.properties,
            eq(s.properties.id, s.propertyCoupons.propertyId)
          )
          .execute();

        if (!results || results.length === 0 || !results[0]?.coupon) {
          return c.json({ valid: false, message: "Invalid coupon code" }, 404);
        }

        const coupon = results[0].coupon;
        const applicable_properties = results
          .filter((r) => r.property)
          .map((r) => ({
            id: r.property?.id,
            name: r.property?.propertyName || null,
            type: r.property?.propertyTypeId || null,
          }));

        const applicables_days = (
          coupon.applicableDays || [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ]
        ).map((day) => ({ day, selected: true }));

        if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
          return c.json(
            { valid: false, message: "Coupon usage limit exceeded" },
            400
          );
        }
        if (
          coupon.minBookingAmount > 0 &&
          minBookingAmount !== undefined &&
          minBookingAmount < coupon.minBookingAmount
        ) {
          return c.json(
            {
              valid: false,
              message: `Minimum booking amount is ${coupon.minBookingAmount}`,
            },
            400
          );
        }

        const response = {
          status: coupon.isActive ? 1 : 0,
          coupon_name: coupon.name,
          coupon_code: coupon.code,
          valid_from: coupon.createdAt,
          valid_untill: new Date(
            Date.now() + 24 * 60 * 60 * 1000
          ).toISOString(),
          coupon_type: coupon.discountPercentage ? "Percentage" : "Flat",
          value: coupon.discountPercentage || coupon.flatDiscount || 0,
          max_value: coupon.maxDiscountAmount,
          applicables_days,
          applicable_properties,
          created_at: coupon.createdAt,
          created_by: coupon.createdBy || null,
          id: coupon.id,
        };

        return c.json([response], 200);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return c.json({ error: "Invalid coupon code format" }, 400);
        }
        return c.json({ error: "Failed to validate coupon" }, 500);
      }
    }
  )

  // Search and paginate coupons (admin only)
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const {
          pageNumber,
          perPage,
          searchKey,
          searchBy,
          orderBy,
          orderDirection,
          isActive,
        } = c.req.valid("json");
        const offset = (pageNumber - 1) * perPage;
        let query = db.select().from(s.coupons).$dynamic();
        if (searchKey && searchBy) {
          query = query.where(ilike(s.coupons[searchBy], `%${searchKey}%`));
        }
        if (isActive !== undefined) {
          query = query.where(eq(s.coupons.isActive, isActive));
        }
        const columnMap = {
          createdAt: s.coupons.createdAt,
          name: s.coupons.name,
          code: s.coupons.code,
        } as const;
        const orderCol = columnMap[orderBy];
        const orderFn = orderDirection === "asc" ? asc : desc;
        query = query.orderBy(orderFn(orderCol));
        const result = await query.limit(perPage).offset(offset).execute();
        return c.json({ data: result }, 200);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return c.json({ error: "Validation failed" }, 400);
        }
        return c.json({ error: "Failed to paginate coupons" }, 500);
      }
    }
  )

  // Get coupon by ID (admin only)
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [coupon] = await db
        .select()
        .from(s.coupons)
        .where(eq(s.coupons.id, id))
        .limit(1)
        .execute();
      if (!coupon) {
        return c.json({ error: "Coupon not found" }, 404);
      }
      return c.json({ data: coupon }, 200);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({ error: "Invalid coupon ID" }, 400);
      }
      return c.json({ error: "Failed to fetch coupon" }, 500);
    }
  })

  // Create new coupon (admin only)
  .post("/", requireAuth, zValidator("json", createCouponSchema), async (c) => {
    try {
      const payload = c.req.valid("json");
      const authUser = c.get("authUser");
      const [newCoupon] = await db.insertAsAdmin(
        authUser.uid,
        s.coupons,
        payload
      );
      return c.json({ data: newCoupon }, 201);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({ error: "Validation failed" }, 400);
      }
      return c.json({ error: "Failed to create coupon" }, 500);
    }
  })

  // Update coupon (admin only)
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCouponSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const payload = c.req.valid("json");
        const authUser = c.get("authUser");
        const [updated] = await db.updateAsAdmin(
          authUser.uid,
          s.coupons,
          {
            ...payload,
            discountPercentage: payload.discountPercentage?.toString(),
          },
          eq(s.coupons.id, id)
        );
        return c.json({ data: updated }, 200);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return c.json({ error: "Validation failed" }, 400);
        }
        return c.json({ error: "Failed to update coupon" }, 500);
      }
    }
  )

  // Delete coupon (admin only)
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");

        const [exist] = await db

          .select()
          .from(s.coupons)
          .where(eq(s.coupons.id, id))
          .limit(1)
          .execute();
        if (!exist) {
          return c.json({ error: "Coupon not found" }, 404);
        }

        const [deleted] = await db.deleteAsAdmin(
          c.get("authUser").uid,
          s.coupons,
          eq(s.coupons.id, id)
        );
        if (!deleted) {
          return c.json({ error: "Coupon not found" }, 404);
        }
        return c.json({ message: "Coupon deleted successfully" }, 200);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return c.json({ error: "Invalid coupon ID" }, 400);
        }
        return c.json({ error: "Failed to delete coupon" }, 500);
      }
    }
  );

export default coupons;
export type CouponsType = typeof coupons;
