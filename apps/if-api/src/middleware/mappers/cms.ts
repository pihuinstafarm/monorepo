import { createMiddleware } from "hono/factory";

// Field mapping configurations for CMS
const LEGACY_TO_NEW_FIELD_MAP = {
  title: "title",
  heading: "heading",
  subHeading: "subHeading",
  content: "content",
  hero_banner: "photo",
  slug: "slug",
  metadata: "meta",
  isActive: "isActive",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  title: "title",
  heading: "heading",
  subHeading: "subHeading",
  content: "content",
  photo: "hero_banner",
  photoUrl: "hero_banner",
  slug: "slug",
  meta: "metadata",
  isActive: "isActive",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  adminCreatedBy: "created_by",
  adminUpdatedBy: "updated_by",
  id: "id",
};

// Map legacy request to new format
export const mapLegacyCmsRequestToNew = (legacyData: any) => {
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
export const mapNewCmsResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleCmsToLegacy);
  }

  return mapSingleCmsToLegacy(newData);
};

const mapSingleCmsToLegacy = (cms: any) => {
  if (!cms) return cms;

  const mapped: any = {};

  Object.keys(cms).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = cms[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else {
      mapped[legacyKey] = cms[key];
    }
  });

  return mapped;
};

// Middleware to handle legacy CMS API compatibility
export const legacyCmsMapper = createMiddleware<{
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
      const mappedBody = mapLegacyCmsRequestToNew(originalBody);
      const headers = new Headers();
      c.res.headers.forEach((value, key) => {
        headers.set(key, value);
      });
      // @ts-ignore
      c.req = new Request(c.req.url, {
        method: c.req.method,
        headers,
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
      const legacyData = mapNewCmsResponseToLegacy(response.data);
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
