import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { MetadataService } from "@repo/services/metadata-service";
import { legacyFaqsMapper } from "../middleware/mappers/faqs.ts";

const idParamSchema = z.object({
  id: z.string(),
});

const routes = new Hono();

const faqs = routes
  .use("*", legacyFaqsMapper)
  .get("/", async (c) => {
    try {
      const metadata = await MetadataService.getAllPagesMetadata();
      return c.json({ data: metadata }, 200);
    } catch (error: any) {
      console.error(error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch metadata" },
        500
      );
    }
  })

  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const metadata = await MetadataService.getPageMetadataById(id);

      if (!metadata) {
        return c.json(
          { success: false, data: null, message: "metadata not found" },
          404
        );
      }

      return c.json({ data: metadata }, 200);
    } catch (error: any) {
      console.error(error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch metadata" },
        500
      );
    }
  });

export default faqs;
export type FaqsType = typeof faqs;
