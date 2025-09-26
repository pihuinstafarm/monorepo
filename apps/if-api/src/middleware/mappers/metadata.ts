import { createMiddleware } from "hono/factory";

// Middleware to handle legacy metadata API compatibility
export const legacyMetadataMapper = createMiddleware<{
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

    if (response.data) {
      const legacyData = response.data;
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
