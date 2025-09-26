import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import { requireAuth, optionalAuth } from "../middleware/auth.ts";
import { legacySettingsMapper } from "../middleware/mappers/settings.ts";

const routes = new Hono();

const settingIdSchema = z.object({
  id: z.string().min(1),
});

const websiteSettingsSchema = z.object({
  centralPhone: z.string().nullish(),
  supportPhone: z.string().nullish(),
  metaDescription: z.string().nullish(),
  metaTitle: z.string().nullish(),
  whatsappPhone: z.string().nullish(),
  homePhone: z.string().nullish(),
  metaKeywords: z.string().nullish(),
  siteTitle: z.string().nullish(),
  supportEmail: z.string().email("Invalid email format").nullish(),
  description: z.string().nullish(),
});

const updateSettingSchema = websiteSettingsSchema.partial().extend({
  value: z.record(z.any()).optional(),
  description: z.string().nullish(),
  updatedBy: z.string().nullish(),
});

const transformSettingToApiFormat = (
  setting: typeof s.settings.$inferSelect
) => {
  return {
    id: setting.id,
    ...(typeof setting.value === "object" && setting.value !== null
      ? setting.value
      : { value: setting.value }),
    updatedBy: setting.adminUpdatedBy || setting.adminCreatedBy,
    updatedAt: setting.updatedAt,
    ...(setting.description && { description: setting.description }),
  };
};

const settings = routes
  .use("*", legacySettingsMapper)
  .get("/:id", zValidator("param", settingIdSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [result] = await db
        .select()
        .from(s.settings)
        .where(eq(s.settings.id, id))
        .limit(1);
      if (!result) {
        return c.json(
          { success: false, data: null, message: "Setting not found" },
          404
        );
      }
      return c.json(
        { success: true, data: transformSettingToApiFormat(result) },
        200
      );
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { success: false, data: null, message: "Invalid setting ID format" },
          400
        );
      }
      return c.json(
        { success: false, data: null, message: "Failed to fetch setting" },
        500
      );
    }
  })
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", settingIdSchema),
    zValidator("json", updateSettingSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const data = c.req.valid("json");
        const authUser = c.get("authUser");

        const [existing] = await db
          .select()
          .from(s.settings)
          .where(eq(s.settings.id, id))
          .limit(1);
        if (!existing) {
          return c.json(
            {
              success: false,
              error: "Setting not found",
            },
            404
          );
        }
        console.log("new data:", data);
        const existingValue = existing.value || {};
        let newValue: Record<string, any> = existingValue;
        if (
          data.value !== undefined &&
          typeof existingValue === "object" &&
          existingValue !== null
        ) {
          const keys = new Set([
            ...Object.keys(existingValue),
            ...Object.keys(data.value || {}),
          ]);
          const newValueEntries = Array.from(keys).map((key) => {
            console.log("key:", key, data.value?.[key], existingValue[key]);
            return [
              key,
              data.value?.[key] !== undefined
                ? data.value[key]
                : existingValue[key],
            ];
          });
          newValue = Object.fromEntries(newValueEntries);
        }
        console.log("newValue:", newValue);
        const updateData: Record<string, any> = {
          ...existing,
          value: newValue,
        };
        if (data.description !== undefined) {
          updateData.description = data.description;
        }
        updateData.adminUpdatedBy = data.updatedBy || authUser?.uid;
        updateData.updatedAt = new Date().toISOString();
        const [result] = await db
          .update(s.settings)
          .set(updateData)
          .where(eq(s.settings.id, id))
          .returning();
        if (!result) {
          return c.json(
            { success: false, data: null, message: "Setting not found" },
            404
          );
        }
        return c.json(
          { success: true, data: transformSettingToApiFormat(result) },
          200
        );
      } catch (error: any) {
        console.error("Error updating setting:", error);
        if (error instanceof z.ZodError) {
          return c.json(
            { success: false, data: null, message: "Invalid input data" },
            400
          );
        }
        return c.json(
          { success: false, data: null, message: "Failed to update setting" },
          500
        );
      }
    }
  );

export default settings;
