import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { MetadataService } from "@repo/services/metadata-service";
import { legacyMetadataMapper } from "../middleware/mappers/metadata.ts";

const idParamSchema = z.object({
  id: z.string(),
});

const routes = new Hono();

const metadata = routes
  .use("*", legacyMetadataMapper)
  .get("/", async (c) => {
    try {
      const metadatasData = await MetadataService.getAllPagesMetadata();
      return c.json({ data: metadatasData }, 200);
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
      const metadatas = await MetadataService.getPageMetadataById(id);

      if (!metadatas) {
        return c.json(
          { success: false, data: null, message: "metadatas not found" },
          404
        );
      }

      return c.json({ data: metadatas }, 200);
    } catch (error: any) {
      console.error(error);
      return c.json(
        { success: false, data: null, message: "Failed to fetch metadatas" },
        500
      );
    }
  });

export default metadata;
export type MetadataType = typeof metadata;
