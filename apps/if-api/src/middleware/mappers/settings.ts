import { createMiddleware } from "hono/factory";

const NEW_TO_LEGACY_FIELD_MAP = {
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  createdAt: "created_at",
  createdBy: "created_by",
  id: "id",
  central_phone: "central_phone",
  support_phone: "support_phone",
  meta_description: "meta_description",
  meta_title: "meta_title",
  whatsapp_phone: "whatsapp_phone",
  home_phone: "home_phone",
  meta_keywords: "meta_keywords",
  site_title: "site_title",
  support_email: "support_email",
};

export const mapNewSettingsResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  const mapped: any = {};

  Object.keys(newData).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    // Format datetime fields to legacy format
    if (key === "updatedAt" || key === "createdAt") {
      // Convert from "2025-07-04 11:39:12.123+05:30" to "2025-06-17 21:45:22"
      const dateValue = newData[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else {
      mapped[legacyKey] = newData[key];
    }
  });

  delete mapped.description;

  return mapped;
};

export const legacySettingsMapper = createMiddleware<{
  Variables: {
    isLegacyRequest: boolean;
  };
}>(async (c, next) => {
  const isLegacyRequest = c.req.header("X-Legacy-API") === "true" || true;
  c.set("isLegacyRequest", isLegacyRequest);

  if (!isLegacyRequest) {
    return await next();
  }

  await next();

  if (isLegacyRequest) {
    const response = await c.res.clone().json();

    if (response.success && response.data) {
      const legacyData = mapNewSettingsResponseToLegacy(response.data);

      // Copy headers from original response, especially CORS headers
      const headers = new Headers();
      c.res.headers.forEach((value, key) => {
        headers.set(key, value);
      });
      headers.set("Content-Type", "application/json");

      c.res = undefined;
      c.res = new Response(JSON.stringify(legacyData), {
        status: 200,
        headers: headers,
      });
    }
  }
});
