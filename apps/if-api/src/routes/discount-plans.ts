import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, inArray } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";

const routes = new Hono();

const createDiscountPlanSchema = z.object({
  name: z.string().min(1),
  discount: z
    .array(
      z.object({
        minDays: z.number().int().min(1),
        discountPercentage: z.number().min(0).max(100).optional(),
        flatDiscount: z.number().min(0).optional(),
      })
    )
    .min(1),
  isActive: z.boolean().default(true),
});

const updateDiscountPlanSchema = z
  .object({
    name: z.string().min(1).optional(),
    discount: z
      .array(
        z.object({
          minDays: z.number().int().min(1),
          discountPercentage: z.number().min(0).max(100).optional(),
          flatDiscount: z.number().min(0).optional(),
        })
      )
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name", "createdAt", "updatedAt", "isActive"]).optional(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().uuid() });

const columnMap: Record<string, any> = {
  name: s.discountPlans.name,
  createdAt: s.discountPlans.createdAt,
  updatedAt: s.discountPlans.updatedAt,
  isActive: s.discountPlans.isActive,
  id: s.discountPlans.id,
};

// Helper to fetch a plan with its values
async function getPlanWithValues(planId: string) {
  const planRows = await db
    .select()
    .from(s.discountPlans)
    .where(eq(s.discountPlans.id, planId))
    .limit(1)
    .execute();
  if (planRows.length === 0) return null;
  const values = await db
    .select()
    .from(s.discountPlansValues)
    .where(eq(s.discountPlansValues.discountPlanId, planId))
    .execute();
  return { ...planRows[0], discount: values };
}

// Helper to fetch all plans with their values
async function getAllPlansWithValues() {
  const plans = await db
    .select()
    .from(s.discountPlans)
    .orderBy(desc(s.discountPlans.createdAt))
    .execute();
  const planIds = plans.map((p) => p.id);
  const allValues = planIds.length
    ? await db
        .select()
        .from(s.discountPlansValues)
        .where(inArray(s.discountPlansValues.discountPlanId, planIds))
        .execute()
    : [];
  const valuesByPlan: Record<string, any[]> = {};
  allValues.forEach((v) => {
    (valuesByPlan[v.discountPlanId] ??= []).push(v);
  });
  return plans.map((plan) => ({
    ...plan,
    discount: valuesByPlan[plan.id] || [],
  }));
}

const discountPlans = routes
  .get("/", requireAuth, async (c) => {
    try {
      const result = await getAllPlansWithValues();
      return c.json({ data: result }, 200);
    } catch (error) {
      return c.json({ error: "Failed to fetch discount plans" }, 500);
    }
  })

  // Paginate discount plans
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
      try {
        const {
          pageNumber = 1,
          perPage = 10,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
          attributes,
        } = c.req.valid("json");

        let query = db.select().from(s.discountPlans).$dynamic();

        if (searchKey && searchBy && columnMap[searchBy]) {
          query = query.where(like(columnMap[searchBy], `%${searchKey}%`));
        }

        if (orderBy && columnMap[orderBy]) {
          const orderFn = sortorder === "asc" ? asc : desc;
          query = query.orderBy(orderFn(columnMap[orderBy]));
        } else {
          query = query.orderBy(desc(s.discountPlans.createdAt));
        }

        query = query.limit(perPage).offset((pageNumber - 1) * perPage);

        const plans = await query
          .limit(perPage)
          .offset((pageNumber - 1) * perPage)
          .execute();
        const planIds = plans.map((p) => p.id);
        const allValues = planIds.length
          ? await db
              .select()
              .from(s.discountPlansValues)
              .where(inArray(s.discountPlansValues.discountPlanId, planIds))
              .execute()
          : [];
        const valuesByPlan: Record<string, any[]> = {};
        allValues.forEach((v) => {
          (valuesByPlan[v.discountPlanId] ??= []).push(v);
        });
        const result = plans.map((plan) => ({
          ...plan,
          discount: valuesByPlan[plan.id] || [],
        }));
        if (attributes) {
          const fields = attributes.split(",");
          return c.json(
            result.map((plan) => {
              const obj: any = { id: plan.id };
              fields.forEach((attr) => {
                if (attr in plan) {
                  obj[attr] = (plan as any)[attr] ?? "";
                }
              });
              return obj;
            }),
            200
          );
        }
        return c.json({ data: result }, 200);
      } catch (error) {
        return c.json({ error: "Failed to paginate discount plans" }, 500);
      }
    }
  )

  // Get discount plan by ID
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const plan = await getPlanWithValues(id);
      if (!plan) {
        return c.json(
          { success: false, data: null, message: "Discount plan not found" },
          404
        );
      }
      return c.json({ data: plan }, 200);
    } catch (error) {
      return c.json({ error: "Failed to fetch discount plan" }, 500);
    }
  })

  // Create new discount plan
  .post(
    "/",
    requireAuth,
    zValidator("json", createDiscountPlanSchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const existingPlan = await db
          .select()
          .from(s.discountPlans)
          .where(eq(s.discountPlans.name, data.name))
          .limit(1);

        if (existingPlan.length > 0) {
          return c.json(
            { error: "Discount plan with this name already exists" },
            409
          );
        }

        // Insert plan
        const planInsert: any = { name: data.name };
        if ("isActive" in s.discountPlans) planInsert.isActive = data.isActive;
        const [plan] = await db.insertAsAdmin(
          authUser.uid,
          s.discountPlans,
          planInsert
        );
        if (!plan) {
          return c.json({ error: "Failed to create discount plan" }, 500);
        }
        // Insert values
        if (data.discount && data.discount.length) {
          await db.insertAsAdmin(
            authUser.uid,
            s.discountPlansValues,
            data.discount.map((v) => ({
              discountPlanId: plan.id,
              minDays: v.minDays,
              discountPercentage: v.discountPercentage,
              flatDiscount: v.flatDiscount,
            }))
          );
        }
        const fullPlan = await getPlanWithValues(plan.id);
        return c.json({ data: fullPlan }, 201);
      } catch (error) {
        console.error("Error creating discount plan:", error);
        return c.json({ error: "Failed to create discount plan" }, 500);
      }
    }
  )

  // Update discount plan
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateDiscountPlanSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const [existingPlan] = await db
          .select()
          .from(s.discountPlans)
          .where(eq(s.discountPlans.id, id))
          .limit(1);

        if (!existingPlan) {
          return c.json({ error: "Discount plan not found" }, 404);
        }
        console.log("Updating plan", authUser.uid);
        // Update plan meta
        await db.updateAsAdmin(
          authUser.uid,
          s.discountPlans,
          data,
          eq(s.discountPlans.id, id)
        );

        // Replace values if provided
        if (data.discount) {
          await db.deleteAsAdmin(
            authUser.uid,
            s.discountPlansValues,
            eq(s.discountPlansValues.discountPlanId, id)
          );

          db.updateAsAdmin(
            authUser.uid,
            s.discountPlansValues,
            data.discount.map((v) => ({
              discountPlanId: id,
              minDays: v.minDays,
              discountPercentage: v.discountPercentage?.toString(),
              flatDiscount: v.flatDiscount,
            })),
            eq(s.discountPlansValues.discountPlanId, id)
          );
        }
        const updatedPlan = await getPlanWithValues(id);
        return c.json({ data: updatedPlan }, 200);
      } catch (error) {
        console.error("Error updating discount plan:", error);
        return c.json({ error: "Failed to update discount plan" }, 500);
      }
    }
  )

  // Delete discount plan
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await db.deleteAsAdmin(
          authUser.uid,
          s.discountPlans,
          eq(s.discountPlans.id, id)
        );

        return c.json(
          { success: true, message: "Discount plan deleted successfully" },
          200
        );
      } catch (error) {
        return c.json({ error: "Failed to delete discount plan" }, 500);
      }
    }
  );

export default discountPlans;
