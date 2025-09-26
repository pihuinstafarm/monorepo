import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, ne, desc, asc, and, like, sql } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";

const cancellationRuleSchema = z.object({
  refund: z.number().min(0).max(100),
  days: z.number().int().min(0),
  lessThan: z.boolean().default(true),
});

const createCancellationPlanSchema = z.object({
  name: z.string().min(1, "Name is required"),
  rules: z
    .array(cancellationRuleSchema)
    .min(1, "At least one cancellation rule is required"),
});

const updateCancellationPlanSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  rules: z.array(cancellationRuleSchema).optional(),
});

const paginationSchema = z.object({
  pageNumber: z.number().int().min(1).optional(),
  perPage: z.number().int().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["name"]).optional(),
  orderBy: z.enum(["created_at", "name"]).optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const routes = new Hono();
type PlanWithRules = {
  plan: typeof s.cancellationPlans.$inferSelect;
  rules: (typeof s.cancellationPercentages.$inferSelect)[];
};
const cancellationPlansRoutes = routes
  .get("/", requireAuth, async (c) => {
    try {
      const plans = await db
        .select({
          plan: s.cancellationPlans,
          rule: s.cancellationPercentages,
        })
        .from(s.cancellationPlans)
        .innerJoin(
          s.cancellationPercentages,
          eq(
            s.cancellationPlans.id,
            s.cancellationPercentages.cancellationPlanId
          )
        )
        .orderBy(desc(s.cancellationPlans.createdAt));

      const plansMap = new Map<string, PlanWithRules>();
      plans.forEach((item) => {
        const planId = item.plan.id;
        if (!plansMap.has(planId)) {
          plansMap.set(planId, { plan: item.plan, rules: [] });
        }
        plansMap.get(planId)?.rules.push(item.rule);
      });
      const result = Array.from(plansMap.values()).map(({ plan, rules }) => ({
        ...plan,
        rules,
      }));
      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error fetching cancellation plans:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const rows = await db
        .select()
        .from(s.cancellationPlans)
        .innerJoin(
          s.cancellationPercentages,
          eq(
            s.cancellationPlans.id,
            s.cancellationPercentages.cancellationPlanId
          )
        )
        .where(eq(s.cancellationPlans.id, id))
        .execute();
      if (rows.length === 0) {
        return c.json(
          {
            success: false,
            data: null,
            message: "Cancellation plan not found",
          },
          404
        );
      }
      const rules = rows.map((item) => item.cancellationPercentages);
      const result = { ...rows[0]!.cancellationPlans, rules };
      return c.json({ data: result }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            success: false,
            error: "Invalid cancellation plan ID",
            details: error.errors,
          },
          400
        );
      }
      console.error("Error fetching cancellation plan:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const {
          pageNumber,
          perPage,
          searchKey,
          searchBy,
          orderBy,
          sortorder = "desc",
        } = requestData;

        let baseQuery = db
          .select()
          .from(s.cancellationPlans)
          .innerJoin(
            s.cancellationPercentages,
            eq(
              s.cancellationPlans.id,
              s.cancellationPercentages.cancellationPlanId
            )
          )
          .$dynamic();
        baseQuery =
          searchKey && searchBy === "name"
            ? baseQuery.where(like(s.cancellationPlans.name, `%${searchKey}%`))
            : baseQuery;
        const columnMap: Record<string, any> = {
          name: s.cancellationPlans.name,
          created_at: s.cancellationPlans.createdAt,
        };
        const orderColumn = orderBy
          ? columnMap[orderBy] || s.cancellationPlans.createdAt
          : s.cancellationPlans.createdAt;
        const orderDirection = sortorder === "asc" ? asc : desc;
        baseQuery.orderBy(orderDirection(orderColumn));
        if (pageNumber && perPage) {
          baseQuery = baseQuery
            .offset((pageNumber - 1) * perPage)
            .limit(perPage);
        }

        const result = await baseQuery.execute();

        const plansMap = new Map<string, PlanWithRules>();
        result.forEach((item) => {
          const planId = item.cancellationPlans.id;
          if (!plansMap.has(planId)) {
            plansMap.set(planId, { plan: item.cancellationPlans, rules: [] });
          }
          plansMap.get(planId)?.rules.push(item.cancellationPercentages);
        });
        const list = Array.from(plansMap.values()).map(({ plan, rules }) => ({
          ...plan,
          rules,
        }));
        return c.json({ data: list }, 200);
      } catch (error: any) {
        console.error("Error paginating cancellation plans:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )
  .post(
    "/",
    requireAuth,
    zValidator("json", createCancellationPlanSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const [newPlan] = await db.insertAsAdmin(
          authUser.uid,
          s.cancellationPlans,
          { name: requestData.name }
        );
        if (!newPlan) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to create cancellation plan",
            },
            500
          );
        }
        const rules = await db.insertAsAdmin(
          authUser.uid,
          s.cancellationPercentages,
          requestData.rules.map((refund) => ({
            cancellationPlanId: newPlan.id,
            percentage: refund.refund.toString(),
            days: refund.days,
            lessThan: refund.lessThan,
          }))
        );

        const result = { ...newPlan, rules };
        return c.json({ data: result }, 201);
      } catch (error: any) {
        console.error("Error creating cancellation plan:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to create cancellation plan",
          },
          500
        );
      }
    }
  )
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCancellationPlanSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");
        let updatedPlan: typeof s.cancellationPlans.$inferSelect | undefined;
        if (requestData.name) {
          const [updated] = await db.updateAsAdmin(
            authUser.uid,
            s.cancellationPlans,
            { name: requestData.name },
            eq(s.cancellationPlans.id, id)
          );
          updatedPlan = updated;
        }

        let rules;
        if (requestData.rules) {
          await db.deleteAsAdmin(
            authUser.uid,
            s.cancellationPercentages,
            eq(s.cancellationPercentages.cancellationPlanId, id)
          );
          rules = await db.insertAsAdmin(
            authUser.uid,
            s.cancellationPercentages,
            requestData.rules.map((refund) => ({
              cancellationPlanId: id,
              percentage: refund.refund.toString(),
              days: refund.days,
              lessThan: refund.lessThan,
            }))
          );
        } else {
          rules = await db
            .select()
            .from(s.cancellationPercentages)
            .where(eq(s.cancellationPercentages.cancellationPlanId, id))
            .orderBy(asc(s.cancellationPercentages.days));
        }

        const result = { ...updatedPlan, rules };
        return c.json({ data: result }, 200);
      } catch (error: any) {
        console.error("Error updating cancellation plan:", error);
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
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");

        await db.deleteAsAdmin(
          authUser.uid,
          s.cancellationPercentages,
          eq(s.cancellationPercentages.cancellationPlanId, id)
        );
        await db.deleteAsAdmin(
          authUser.uid,
          s.cancellationPlans,
          eq(s.cancellationPlans.id, id)
        );

        return c.json(
          { success: true, message: "Cancellation plan deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error("Error deleting cancellation plan:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default cancellationPlansRoutes;
