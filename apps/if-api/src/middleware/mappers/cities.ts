import { createMiddleware } from "hono/factory";

// Field mapping configurations for cities
const LEGACY_TO_NEW_FIELD_MAP = {
  name: "city",
  state_id: "stateId",
  weight: "weight",
  featured: "featured",
  slug: "slug",
  city_slug: "slug",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  city: "name",
  stateId: "state_id",
  stateName: "state_name",
  stateSlug: "state_slug",
  slug: "city_slug",
  weight: "weight",
  featured: "featured",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  // Fields that remain the same
  id: "id",
};

// Map legacy request to new format
export const mapLegacyCitiesRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    // Map empty strings to null
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  return mapped;
};

// Map new response to legacy format
export const mapNewCitiesResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleCityToLegacy);
  }

  return mapSingleCityToLegacy(newData);
};

const mapSingleCityToLegacy = (city: any) => {
  if (!city) return city;

  const mapped: any = {};

  Object.keys(city).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    // Format datetime fields to legacy format
    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = city[key];
      if (dateValue) {
        // Convert from "2025-07-04 11:39:12.123+05:30" to "2025-05-05 23:28:16"
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else {
      mapped[legacyKey] = city[key];
    }
  });

  // Ensure required fields are present with empty strings if null
  if (!mapped.icon) mapped.icon = "";
  if (mapped.featured === null || mapped.featured === undefined)
    mapped.featured = "";
  // Also set slug as city_slug
  if (mapped.city_slug) {
    mapped.slug = mapped.city_slug;
  }

  return mapped;
};

// Middleware to handle legacy cities API compatibility
export const legacyCitiesMapper = createMiddleware<{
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
      const mappedBody = mapLegacyCitiesRequestToNew(originalBody);

      // Create new request with mapped data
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

  // Only transform response if it's a legacy request
  if (isLegacyRequest) {
    const response = await c.res.clone().json();

    // Transform the response data to legacy format
    if (response.data) {
      const legacyData = mapNewCitiesResponseToLegacy(response.data);
      const headers = new Headers();
      c.res.headers.forEach((value, key) => {
        headers.set(key, value);
      });
      headers.set("Content-Type", "application/json");
      c.res = undefined;
      c.res = new Response(JSON.stringify(legacyData), {
        status: 200,
        headers,
      });
    }
  }
});
