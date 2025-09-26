import { createMiddleware } from "hono/factory";

const LEGACY_TO_NEW_FIELD_MAP = {
  heading: "heading",
  sub_heading: "subHeading",
  banner_url: "bannerUrl",
  banner_url_thumbnail: "bannerUrlThumbnail",
  mob_banner_url: "mobBannerUrl",
  weight: "weight",
  link: "slug",
  altText: "altText",
  property: "property",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  heading: "heading",
  subHeading: "sub_heading",
  bannerUrl: "banner_url",
  bannerUrlThumbnail: "banner_url_thumbnail",
  mobBannerUrl: "mob_banner_url",
  weight: "weight",
  slug: "link",
  altText: "altText",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  id: "id",
  property: "property",
  propertyName: "propertyName",
};

// Map legacy request to new format
export const mapLegacyCarouselRequestToNew = (legacyData: any) => {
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
export const mapNewCarouselResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleCarouselToLegacy);
  }

  return mapSingleCarouselToLegacy(newData);
};

const mapSingleCarouselToLegacy = (carousel: any) => {
  if (!carousel) return carousel;

  const mapped: any = {};

  Object.keys(carousel).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    // Format datetime fields to legacy format
    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = carousel[key];
      if (dateValue) {
        // Convert from "2025-07-04 11:39:12.123+05:30" to "2025-03-22 15:36:27"
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else {
      mapped[legacyKey] = carousel[key];
    }
  });

  // Ensure required fields are present with empty strings if null
  if (!mapped.sub_heading) mapped.sub_heading = "";
  if (!mapped.banner_url_thumbnail) mapped.banner_url_thumbnail = "";

  return mapped;
};

// Middleware to handle legacy carousel API compatibility
export const legacyCarouselMapper = createMiddleware<{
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
      const mappedBody = mapLegacyCarouselRequestToNew(originalBody);
      // Create new request with mapped data
      c.req = new Request(c.req.url, {
        method: c.req.method,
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
      const legacyData = mapNewCarouselResponseToLegacy(response.data);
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
