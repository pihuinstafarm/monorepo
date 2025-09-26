import { createMiddleware } from "hono/factory";

// Field mapping configurations for areas
const LEGACY_TO_NEW_FIELD_MAP = {
  name: "area",
  state_id: "stateId",
  city_id: "cityId",
  weight: "weight",
  featured: "featured",
  slug: "slug",
  metadata: "meta",
  faqs: "faqs",
  information: "information",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  area: "name",
  stateId: "state_id",
  cityId: "city_id",
  stateName: "state_name",
  stateSlug: "state_slug",
  city: "city_name",
  citySlug: "city_slug",
  weight: "weight",
  featured: "featured",
  slug: "slug",
  meta: "metadata",
  faqs: "faqs",
  information: "information",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  id: "id",
};

// Map legacy request to new format
export const mapLegacyAreasRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  return mapped;
};

// Map new response to legacy format
export const mapNewAreasResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleAreaToLegacy);
  }

  return mapSingleAreaToLegacy(newData);
};

const mapSingleAreaToLegacy = (area: any) => {
  if (!area) return area;

  const mapped: any = {};

  Object.keys(area).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = area[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else {
      mapped[legacyKey] = area[key];
    }
  });

  return mapped;
};

// Middleware to handle legacy areas API compatibility
export const legacyAreasMapper = createMiddleware<{
  Variables: {
    isLegacyRequest: boolean;
  };
}>(async (c, next) => {
  const isLegacyRequest = c.req.header("X-Legacy-API") === "true" || true;
  c.set("isLegacyRequest", isLegacyRequest);

  if (!isLegacyRequest) {
    return await next();
  }

  // Map request body for legacy format
  if (c.req.method === "POST" || c.req.method === "PATCH") {
    try {
      const originalBody = await c.req.json();
      const mappedBody = mapLegacyAreasRequestToNew(originalBody);
      c.req = new Request(c.req.url, {
        method: c.req.method,
        headers: c.req.headers,
        body: JSON.stringify(mappedBody),
      });
    } catch (error) {
      // If JSON parsing fails, continue without mapping
    }
  }

  await next();

  if (isLegacyRequest) {
    const response = await c.res.clone().json();
    if (response.data) {
      const legacyData = mapNewAreasResponseToLegacy(response.data);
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
