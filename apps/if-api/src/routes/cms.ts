import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import { legacyCmsMapper } from "../middleware/mappers/cms.ts";

const routes = new Hono();

const createCmsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  heading: z.string().min(1, "Heading is required"),
  subHeading: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  photo: z.string().uuid().optional(),
  isActive: z.boolean().default(true),
  slug: z.string().min(1, "Slug is required").max(255),
  metadata: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      metaUrl: z.string().optional(),
      metaImage: z.string().optional(),
    })
    .optional(),
});

const updateCmsSchema = z
  .object({
    title: z.string().min(1).optional(),
    heading: z.string().min(1).optional(),
    subHeading: z.string().optional(),
    content: z.string().optional(),
    photo: z.string().uuid().optional(),
    isActive: z.boolean().optional(),
    metadata: z
      .object({
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        metaUrl: z.string().optional(),
        metaImage: z.string().optional(),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.enum(["title", "heading", "content", "slug"]).optional(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
  LastDocument: z.any().optional(),
  attributes: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid CMS ID format"),
});

// Standard select fields
const cmsSelectFields = {
  id: s.cms.id,
  title: s.cms.title,
  heading: s.cms.heading,
  subHeading: s.cms.subHeading,
  content: s.cms.content,
  photo: s.cms.photo,
  isActive: s.cms.isActive,
  slug: s.cms.slug,
  meta: s.cms.meta,
  createdAt: s.cms.createdAt,
  updatedAt: s.cms.updatedAt,
  adminCreatedBy: s.cms.adminCreatedBy,
  adminUpdatedBy: s.cms.adminUpdatedBy,
  photoUrl: s.photos.photoUrl,
};

const transformCmsToApiFormat = (
  cmsItem: typeof s.cms.$inferSelect & {
    photoUrl: string | null;
  }
) => {
  return {
    id: cmsItem.id,
    title: cmsItem.title,
    heading: cmsItem.heading,
    subHeading: cmsItem.subHeading,
    content: cmsItem.content,
    heroBanner: cmsItem.photoUrl,
    slug: cmsItem.slug,
    metadata: cmsItem.meta || {
      metaTitle: "",
      metaDescription: "",
      metaUrl: "",
      metaImage: "",
    },
    createdAt: cmsItem.createdAt,
    updatedAt: cmsItem.updatedAt,
    createdBy: cmsItem.adminCreatedBy,
    updatedBy: cmsItem.adminUpdatedBy,
  };
};

// Get all CMS items -  /
const cms = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyCmsMapper)

  .get("/", async (c) => {
    try {
      const result = await db
        .select(cmsSelectFields)
        .from(s.cms)
        .leftJoin(s.photos, eq(s.cms.photo, s.photos.id))
        .orderBy(desc(s.cms.createdAt))
        .execute();
      const transformedData = result.map(transformCmsToApiFormat);
      return c.json({ data: transformedData }, 200);
    } catch (error: any) {
      console.error("Error fetching CMS:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Paginate CMS items
  .post("/paginate", zValidator("json", paginateSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const {
        pageNumber,
        perPage,
        searchKey,
        searchBy,
        orderBy,
        sortorder = "desc",
      } = requestData;

      let query = db
        .select(cmsSelectFields)
        .from(s.cms)
        .leftJoin(s.photos, eq(s.cms.photo, s.photos.id))
        .$dynamic();

      if (searchBy && searchKey) {
        const columnMap: Record<string, any> = {
          title: s.cms.title,
          heading: s.cms.heading,
          content: s.cms.content,
          slug: s.cms.slug,
        };
        const searchColumn = columnMap[searchBy] || s.cms.title;
        query = query.where(like(searchColumn, `${searchKey}%`));
      }

      if (orderBy) {
        const columnMap: Record<string, any> = {
          title: s.cms.title,
          heading: s.cms.heading,
          createdAt: s.cms.createdAt,
          updatedAt: s.cms.updatedAt,
        };
        const orderColumn = columnMap[orderBy] || s.cms.createdAt;
        const orderDirection = sortorder === "asc" ? asc : desc;
        query = query.orderBy(orderDirection(orderColumn));
      } else {
        query = query.orderBy(desc(s.cms.createdAt));
      }

      if (perPage) {
        query = query.limit(perPage);
        if (pageNumber && pageNumber > 1) {
          const offset = (pageNumber - 1) * perPage;
          query = query.offset(offset);
        }
      }

      const result = await query.execute();
      return c.json({ data: result }, 200);
    } catch (error: any) {
      console.error("Error paginating CMS:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Get CMS item by ID
  .get("/:id", zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const [result] = await db
        .select(cmsSelectFields)
        .from(s.cms)
        .leftJoin(s.photos, eq(s.cms.photo, s.photos.id))
        .where(eq(s.cms.id, id))
        .limit(1)
        .execute();
      if (!result) {
        return c.json(
          { success: false, data: null, message: "CMS item not found" },
          404
        );
      }
      return c.json({ data: transformCmsToApiFormat(result) }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            success: false,
            error: "Invalid CMS ID format",
            details: error.errors,
          },
          400
        );
      }
      console.error("Error fetching CMS item:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Create new CMS item
  .post("/", requireAuth, zValidator("json", createCmsSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const authUser = c.get("authUser");

      if (requestData.photo) {
        const existingPhoto = await db
          .select()
          .from(s.photos)
          .where(eq(s.photos.id, requestData.photo))
          .limit(1)
          .execute();

        if (existingPhoto.length === 0) {
          return c.json(
            { success: false, data: null, message: "Photo not found" },
            404
          );
        }
      }

      const [result] = await db.insertAsAdmin(authUser.uid, s.cms, requestData);
      if (!result) {
        return c.json(
          { success: false, data: null, message: "Failed to create CMS item" },
          500
        );
      }

      const [createdResult] = await db
        .select(cmsSelectFields)
        .from(s.cms)
        .leftJoin(s.photos, eq(s.cms.photo, s.photos.id))
        .where(eq(s.cms.id, result.id))
        .limit(1)
        .execute();

      if (!createdResult) {
        return c.json(
          { success: false, data: null, message: "CMS item not found" },
          404
        );
      }
      return c.json({ data: transformCmsToApiFormat(createdResult) }, 201);
    } catch (error: any) {
      console.error("Error creating CMS item:", error);
      return c.json(
        { success: false, data: null, message: "Failed to create CMS item" },
        500
      );
    }
  })

  // Update CMS item
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCmsSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        if (requestData.photo) {
          const existingPhoto = await db
            .select()
            .from(s.photos)
            .where(eq(s.photos.id, requestData.photo))
            .limit(1)
            .execute();

          if (existingPhoto.length === 0) {
            return c.json(
              { success: false, data: null, message: "Photo not found" },
              404
            );
          }
        }

        await db.updateAsAdmin(
          authUser.uid,
          s.cms,
          requestData,
          eq(s.cms.id, id)
        );
        const [updatedResult] = await db
          .select(cmsSelectFields)
          .from(s.cms)
          .leftJoin(s.photos, eq(s.cms.photo, s.photos.id))
          .where(eq(s.cms.id, id))
          .limit(1)
          .execute();

        if (!updatedResult) {
          return c.json(
            { success: false, data: null, message: "CMS item not found" },
            404
          );
        }
        return c.json({ data: transformCmsToApiFormat(updatedResult) }, 200);
      } catch (error: any) {
        console.error("Error updating CMS item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Delete CMS item
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        await db.deleteAsAdmin(authUser.uid, s.cms, eq(s.cms.id, id));
        return c.json(
          { success: true, message: "CMS item deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error("Error deleting CMS item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default cms;
export type CmsType = typeof cms;
