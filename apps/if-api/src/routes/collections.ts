import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import { legacyCollectionsMapper } from "../middleware/mappers/collections.ts";
import properties from "./properties.ts";

const routes = new Hono();

// Validation schemas
const createCollectionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  heading: z.string().optional(),
  slug: z.string().optional(),
  weight: z.number().default(0),
  hpc: z.number().optional(),
  logo: z.string().optional(),
  altText: z.string().optional(),
  isActive: z.boolean().default(true),
  metadata: z
    .object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      metaUrl: z.string().optional(),
      metaImage: z.string().optional(),
    })
    .optional(),
  information: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
        category: z.string().optional(),
        weight: z.number().default(0),
      })
    )
    .optional(),
});

const updateCollectionSchema = z
  .object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    heading: z.string().optional(),
    slug: z.string().optional(),
    weight: z.number().optional(),
    hpc: z.number().optional(),
    logo: z.string().optional(),
    altText: z.string().optional(),
    isActive: z.boolean().optional(),
    metadata: z
      .object({
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        metaUrl: z.string().optional(),
        metaImage: z.string().optional(),
      })
      .optional(),
    information: z
      .object({
        title: z.string().optional(),
        description: z.string().optional(),
      })
      .optional(),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
          category: z.string().optional(),
          weight: z.number().default(0),
        })
      )
      .optional(),
    properties: z
      .array(
        z.object({
          id: z.string(),
        })
      )
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z.string().nullish(),
  // searchBy: z.enum(["name", "description", "heading", "weight"]).optional(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid collection ID format"),
});

type CollectionWithProperties = {
  id: string;
  name: string;
  description: string | null;
  heading: string | null;
  slug: string | null;
  weight: number;
  hpc: number | null;
  logo: string | null;
  altText: string | null;
  isActive: boolean;
  faqs: (typeof s.collections.$inferSelect)["faqs"];
  meta: (typeof s.collections.$inferSelect)["meta"];
  info: (typeof s.collections.$inferSelect)["info"];
  properties: (typeof s.propertyDetailView.$inferSelect)[];
};

// Get all collections - /
const collections = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyCollectionsMapper)

  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.collections)
        .innerJoin(
          s.collectionProperties,
          eq(s.collections.id, s.collectionProperties.collectionId)
        )
        .innerJoin(
          s.propertyDetailView,
          eq(s.collectionProperties.propertyId, s.propertyDetailView.id)
        )
        .orderBy(desc(s.collections.weight))
        .execute();
      if (result.length === 0) {
        return c.json(null, 200);
      }

      const collectionsMap = new Map<string, CollectionWithProperties>();
      result.forEach((item) => {
        const collectionId = item.collections.id;
        if (!collectionsMap.has(collectionId)) {
          collectionsMap.set(collectionId, {
            id: collectionId,
            name: item.collections.name,
            description: item.collections.description,
            heading: item.collections.heading,
            slug: item.collections.slug,
            weight: item.collections.weight,
            hpc: item.collections.hpc,
            logo: item.collections.logo,
            altText: item.collections.altText,
            isActive: item.collections.isActive,
            properties: [],
          });
        }
        const collection = collectionsMap.get(collectionId);
        if (!collection) return;
        collection.properties.push(item.propertyDetailView);
      });

      const transformedData = Array.from(collectionsMap.values());
      return c.json({ data: transformedData }, 200);
    } catch (error: any) {
      console.error("Error fetching collections:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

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
        .select()
        .from(s.collections)
        .innerJoin(
          s.collectionProperties,
          eq(s.collections.id, s.collectionProperties.collectionId)
        )

        .innerJoin(
          s.propertyDetailView,
          eq(s.collectionProperties.propertyId, s.propertyDetailView.id)
        )
        .$dynamic();

      // Add search functionality
      if (searchBy && searchKey) {
        if (searchBy === "weight") {
          const weightValue = parseInt(searchKey);
          if (!isNaN(weightValue)) {
            query = query.where(eq(s.collections.weight, weightValue));
          }
        } else {
          const columnMap: Record<string, any> = {
            name: s.collections.name,
            description: s.collections.description,
            heading: s.collections.heading,
            slug: s.collections.slug,
          };
          const searchColumn = columnMap[searchBy] || s.collections.name;
          query = query.where(like(searchColumn, `${searchKey}%`));
        }
      }

      if (orderBy) {
        const columnMap: Record<string, any> = {
          name: s.collections.name,
          weight: s.collections.weight,
          createdAt: s.collections.createdAt,
          updatedAt: s.collections.updatedAt,
        };
        const orderColumn = columnMap[orderBy] || s.collections.weight;
        const orderDirection = sortorder === "asc" ? asc : desc;
        query = query.orderBy(orderDirection(orderColumn));
      } else {
        query = query.orderBy(desc(s.collections.weight));
      }

      if (perPage) {
        query = query.limit(perPage);
        if (pageNumber && pageNumber > 1) {
          const offset = (pageNumber - 1) * perPage;
          query = query.offset(offset);
        }
      }

      const result = await query;
      const collectionsMap = new Map<string, CollectionWithProperties>();
      result.forEach((item) => {
        const collectionId = item.collections.id;
        if (!collectionsMap.has(collectionId)) {
          collectionsMap.set(collectionId, {
            id: collectionId,
            name: item.collections.name,
            description: item.collections.description,
            heading: item.collections.heading,
            slug: item.collections.slug,
            weight: item.collections.weight,
            hpc: item.collections.hpc,
            logo: item.collections.logo,
            altText: item.collections.altText,
            isActive: item.collections.isActive,
            info: item.collections.info,
            meta: item.collections.meta,
            faqs: item.collections.faqs,
            properties: [],
          });
        }
        const collection = collectionsMap.get(collectionId);
        if (!collection) return;
        collection.properties.push(item.propertyDetailView);
      });
      const list = Array.from(collectionsMap.values());
      
      // ISSUE_PIYUSH: Temporarily slice list to 1-2 elements to test if large payloads cause build issues
      // const slicedList = Array.isArray(list) ? list.slice(0, 1) : list;
      
      // ISSUE_PIYUSH: Also limit properties within each collection to reduce payload size
      // const trimmedList = slicedList.map(collection => ({
      //   ...collection,
      //   properties: Array.isArray(collection.properties) ? collection.properties.slice(0, 1) : collection.properties
      // }));
      
      return c.json({ data: list }, 200);
    } catch (error: any) {
      console.error("Error paginating collections:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  // Get collection by ID - /:id
  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = idParamSchema.parse({ id: c.req.param("id") });

      const result = await db
        .select()
        .from(s.collections)
        .innerJoin(
          s.collectionProperties,
          eq(s.collections.id, s.collectionProperties.collectionId)
        )
        .innerJoin(
          s.propertyDetailView,
          eq(s.collectionProperties.propertyId, s.propertyDetailView.id)
        )
        .where(eq(s.collections.id, id));

      if (result.length === 0) {
        return c.json(null, 404);
      }

      const collection = result[0]!.collections;
      const properties = result.map((item) => ({
        id: item.propertyDetailView.id,
        name: item.propertyDetailView.propertyName,
        slug: item.propertyDetailView.slug || null,
      }));
      const collectionWithProperties = {
        ...collection,
        properties,
      };
      return c.json({ data: collectionWithProperties }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          { error: "Invalid collection ID format", details: error.errors },
          400
        );
      }
      console.error("Error fetching collection:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  .post(
    "/",
    requireAuth,
    zValidator("json", createCollectionSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const [result] = await db.insertAsAdmin(authUser.uid, s.collections, {
          ...requestData,
          info: requestData.information,
          meta: requestData.metadata,
        });
        if (!result) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to create collection",
            },
            500
          );
        }

        return c.json({ data: result }, 201);
      } catch (error: any) {
        console.error("Error creating collection:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to create collection",
          },
          500
        );
      }
    }
  )

  // Delete collection - /:id
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const id = c.req.param("id");
        const authUser = c.get("authUser");

        await db.deleteAsAdmin(
          authUser.uid,
          s.collections,
          eq(s.collections.id, id)
        );

        return c.json(
          {
            success: true,
            message: "Collection deleted successfully",
          },
          200
        );
      } catch (error: any) {
        console.error("Error deleting collection:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  // Update collection - /:id
  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCollectionSchema),
    async (c) => {
      try {
        const id = c.req.param("id");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const [result] = await db.updateAsAdmin(
          authUser.uid,
          s.collections,
          {
            ...requestData,
            info: requestData.information,
            meta: requestData.metadata,
          },
          eq(s.collections.id, id)
        );

        if (!result) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to update collection",
            },
            500
          );
        }

        if (Array.isArray(requestData.properties)) {
          await db
            .delete(s.collectionProperties)
            .where(eq(s.collectionProperties.collectionId, id));

          if (requestData.properties.length > 0) {
            const propertyRows = requestData.properties.map(
              (prop: { id: string }) => ({
                collectionId: id,
                propertyId: prop.id,
                adminCreatedBy: authUser.uid,
              })
            );
            await db.insertAsAdmin(
              authUser.uid,
              s.collectionProperties,
              propertyRows
            );
          }
        }

        const properties = await db
          .select({
            id: s.propertyDetailView.id,
            name: s.propertyDetailView.propertyName,
            slug: s.propertyDetailView.slug,
          })
          .from(s.collectionProperties)
          .innerJoin(
            s.propertyDetailView,
            eq(s.collectionProperties.propertyId, s.propertyDetailView.id)
          )
          .where(eq(s.collectionProperties.collectionId, id));

        const responseData = {
          ...result,
          properties,
        };

        return c.json({ data: responseData }, 200);
      } catch (error: any) {
        console.error("Error updating collection:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default collections;
export type CollectionsType = typeof collections;
