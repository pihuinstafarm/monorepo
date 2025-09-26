import { Hono } from "hono";
import { logger } from "hono/logger";
import { compress } from "hono/compress";
import { trimTrailingSlash } from "hono/trailing-slash";
import { cors } from "hono/cors";

import routes from "./routes/index.ts";

const app = new Hono({ strict: false });

export const server = app
  .use(logger())
  .use(compress())
  .use(trimTrailingSlash())
  .use(
    cors({
      origin: "*", // Allow all origins for simplicity; adjust as needed
      maxAge: 86400, // Cache preflight response for 24 hours
    })
  )
  // .use("*", async (c, next) => {
  //   await next();
  //   const res = c.res.clone();
  //   const body = await res.json();
  //   console.log("Request:", c.req.method, c.req.url);
  //   console.log("Body:", body);
  //   return c.json(body);
  // })
  .route("/api", routes);

export type AppType = typeof server;
