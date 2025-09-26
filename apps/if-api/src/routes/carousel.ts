import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import { legacyCarouselMapper } from "../middleware/mappers/carousel.ts";

const routes = new Hono();

const createCarouselSchema = z.object({
  heading: z.string().min(1, "Heading is required"),
  subHeading: z.string().optional(),
  property: z.string().uuid("Invalid property ID format").optional(),
  weight: z.number().default(0),
  bannerUrl: z.string().optional(),
  bannerUrlThumbnail: z.string().optional(),
  mobBannerUrl: z.string().optional(),
  slug: z.string().optional(),
  altText: z.string().optional(),
});

const updateCarouselSchema = z
  .object({
    heading: z.string().min(1).optional(),
    subHeading: z.string().optional(),
    property: z.string().uuid().optional(),
    weight: z.number().optional(),
    bannerUrl: z.string().optional(),
    bannerUrlThumbnail: z.string().optional(),
    mobBannerUrl: z.string().optional(),
    slug: z.string().optional(),
    altText: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const paginateSchema = z.object({
  pageNumber: z.number().min(1).optional(),
  perPage: z.number().min(1).max(100).optional(),
  searchKey: z.string().nullish(),
  searchBy: z
    .enum([
      "heading",
      "subHeading",
      "propertyName",
      "weight",
      "createdAt",
      "updatedAt",
    ])
    .optional(),
  orderBy: z.string().optional(),
  sortorder: z.enum(["asc", "desc"]).optional(),
});

const idParamSchema = z.object({
  id: z.string().uuid("Invalid carousel ID format"),
});

const carouselSelectFields = {
  id: s.carousel.id,
  heading: s.carousel.heading,
  subHeading: s.carousel.subHeading,
  property: s.carousel.property,
  propertyName: s.properties.propertyName,
  weight: s.carousel.weight,
  createdAt: s.carousel.createdAt,
  updatedAt: s.carousel.updatedAt,
  photoKey: s.carouselPhotos.key,
  photoUrl: s.photos.photoUrl,
};

type CarouselSelectFields = {
  id: string;
  heading: string;
  subHeading: string | null;
  property: string | null;
  propertyName: string;
  weight: number | null;
  slug: string | null;
  createdAt: string;
  updatedAt: string;
  bannerUrl: string | null;
  bannerUrlThumbnail: string | null;
  mobBannerUrl: string | null;
};

type CarouselSelectResult = {
  id: string;
  heading: string;
  subHeading: string | null;
  property: string | null;
  propertyName: string | null;
  weight: number | null;
  createdAt: string;
  updatedAt: string;
  photoKey: string;
  photoUrl: string;
};
const carousel = routes
  .use("*", legacyCarouselMapper)

  .get("/", async (c) => {
    try {
      // Debug: Check individual table counts
      // console.log("=== CAROUSEL DEBUG START ===");
      
      const carouselCount = await db.select().from(s.carousel).execute();
      // console.log("Carousel table count:", carouselCount.length);
      // console.log("Carousel entries:", carouselCount);
      
      const photosCount = await db.select().from(s.photos).execute();
      // console.log("Photos table count:", photosCount.length);
      
      const carouselPhotosCount = await db.select().from(s.carouselPhotos).execute();
      // console.log("CarouselPhotos table count:", carouselPhotosCount.length);
      // console.log("CarouselPhotos entries:", carouselPhotosCount);
      
      const propertiesCount = await db.select().from(s.properties).execute();
      // console.log("Properties table count:", propertiesCount.length);
      
      // Debug: Check carousel-properties relationship
      const carouselWithProps = await db
        .select({
          carouselId: s.carousel.id,
          carouselHeading: s.carousel.heading,
          carouselPropertyId: s.carousel.property,
          propertyId: s.properties.id,
          propertyName: s.properties.propertyName
        })
        .from(s.carousel)
        .leftJoin(s.properties, eq(s.carousel.property, s.properties.id))
        .execute();
      // console.log("Carousel-Properties relationship:", carouselWithProps);
      
      const result = await db
        .select(carouselSelectFields)
        .from(s.carousel)
        .leftJoin(s.properties, eq(s.carousel.property, s.properties.id))
        .innerJoin(
          s.carouselPhotos,
          eq(s.carousel.id, s.carouselPhotos.carouselId)
        )
        .innerJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
        .orderBy(desc(s.carousel.weight))
        .execute();
      //console.log("Final joined result:", result);
      // console.log("=== CAROUSEL DEBUG END ===");
      const carouselMap = new Map<string, CarouselSelectFields>();

      result.forEach((item: CarouselSelectResult) => {
        const carouselId = item.id;

        if (!carouselMap.has(carouselId)) {
          carouselMap.set(carouselId, {
            id: item.id,
            heading: item.heading,
            subHeading: item.subHeading,
            property: item.property,
            propertyName: item.propertyName || "",
            weight: item.weight,
            slug: "",
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            bannerUrl: null,
            bannerUrlThumbnail: null,
            mobBannerUrl: null,
          });
        }

        const carousel = carouselMap.get(carouselId);
        if (!carousel) return;
        
        // Map photo keys to banner fields based on actual database values
        if (item.photoKey && item.photoUrl) {
          // Handle desktop banner images
          if (item.photoKey.includes('desktop') || item.photoKey.includes('banner')) {
            carousel.bannerUrl = item.photoUrl;
          }
          // Handle mobile banner images
          else if (item.photoKey.includes('mobile') || item.photoKey.includes('mob')) {
            carousel.mobBannerUrl = item.photoUrl;
          }
          // Handle thumbnail images
          else if (item.photoKey.includes('thumbnail') || item.photoKey.includes('thumb')) {
            carousel.bannerUrlThumbnail = item.photoUrl;
          }
          // Default: if no specific key pattern, assign to main banner
          else {
            carousel.bannerUrl = item.photoUrl;
          }
        }
      });

      const rawData = Array.from(carouselMap.values());
      
      // ISSUE_PIYUSH: Temporarily slice rawData to 1-2 elements to test if large payloads cause build issues
      // const slicedData = Array.isArray(rawData) ? rawData.slice(0, 1) : rawData;
      
      return c.json({ data: rawData }, 200);
    } catch (error: any) {
      console.error("Error fetching carousel:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginateSchema),
    async (c) => {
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
          .select(carouselSelectFields)
          .from(s.carousel)
          .innerJoin(s.properties, eq(s.carousel.property, s.properties.id))
          .innerJoin(
            s.carouselPhotos,
            eq(s.carousel.id, s.carouselPhotos.carouselId)
          )
          .innerJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
          .$dynamic();

        if (searchBy && searchKey) {
          if (searchBy === "weight") {
            const weightValue = parseInt(searchKey);
            if (!isNaN(weightValue)) {
              query = query.where(eq(s.carousel.weight, weightValue));
            }
          } else {
            const columnMap: Record<string, any> = {
              heading: s.carousel.heading,
              subHeading: s.carousel.subHeading,
              propertyName: s.properties.propertyName,
            };
            const searchColumn = columnMap[searchBy] || s.carousel.heading;
            query = query.where(like(searchColumn, `%${searchKey}%`));
          }
        }

        if (orderBy) {
          const columnMap: Record<string, any> = {
            heading: s.carousel.heading,
            weight: s.carousel.weight,
            createdAt: s.carousel.createdAt,
            updatedAt: s.carousel.updatedAt,
          };
          const orderColumn = columnMap[orderBy] || s.carousel.weight;
          const orderDirection = sortorder === "asc" ? asc : desc;
          query = query.orderBy(orderDirection(orderColumn));
        } else {
          query = query.orderBy(desc(s.carousel.weight));
        }

        if (perPage) {
          query = query.limit(perPage);
          if (pageNumber && pageNumber > 1) {
            const offset = (pageNumber - 1) * perPage;
            query = query.offset(offset);
          }
        }

        const result = await query.execute();

        const carouselMap = new Map<string, CarouselSelectFields>();

        result.forEach((item) => {
          const carouselId = item.id;

          if (!carouselMap.has(carouselId)) {
            carouselMap.set(carouselId, {
              id: item.id,
              heading: item.heading,
              subHeading: item.subHeading,
              property: item.property,
              propertyName: item.propertyName,
              weight: item.weight,
              slug: "item.slug",
              createdAt: item.createdAt,
              updatedAt: item.updatedAt,
              bannerUrl: null,
              bannerUrlThumbnail: null,
              mobBannerUrl: null,
            });
          }

          const carousel = carouselMap.get(carouselId);
          if (!carousel) return;
          
          // Map photo keys to banner fields based on actual database values
          if (item.photoKey && item.photoUrl) {
            // Handle desktop banner images
            if (item.photoKey.includes('desktop') || item.photoKey.includes('banner')) {
              carousel.bannerUrl = item.photoUrl;
            }
            // Handle mobile banner images
            else if (item.photoKey.includes('mobile') || item.photoKey.includes('mob')) {
              carousel.mobBannerUrl = item.photoUrl;
            }
            // Handle thumbnail images
            else if (item.photoKey.includes('thumbnail') || item.photoKey.includes('thumb')) {
              carousel.bannerUrlThumbnail = item.photoUrl;
            }
            // Default: if no specific key pattern, assign to main banner
            else {
              carousel.bannerUrl = item.photoUrl;
            }
          }
        });

        const groupedResult = Array.from(carouselMap.values());

        return c.json({ data: groupedResult }, 200);
      } catch (error: any) {
        console.error("Error paginating carousel:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  .get("/:id", requireAuth, zValidator("param", idParamSchema), async (c) => {
    try {
      const { id } = c.req.valid("param");
      const rows = await db
        .select(carouselSelectFields)
        .from(s.carousel)
        .innerJoin(s.properties, eq(s.carousel.property, s.properties.id))
        .innerJoin(
          s.carouselPhotos,
          eq(s.carousel.id, s.carouselPhotos.carouselId)
        )
        .innerJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
        .where(eq(s.carousel.id, id))
        .execute();
      if (rows.length === 0) {
        return c.json(
          { success: false, data: null, message: "Carousel item not found" },
          404
        );
      }

      const carousal = rows[0]!;
      const carouselData: CarouselSelectFields = {
        id: carousal.id,
        heading: carousal.heading,
        subHeading: carousal.subHeading,
        property: carousal.property,
        propertyName: carousal.propertyName,
        weight: carousal.weight,
        slug: carousal.slug,
        createdAt: carousal.createdAt,
        updatedAt: carousal.updatedAt,
        bannerUrl: null,
        bannerUrlThumbnail: null,
        mobBannerUrl: null,
      };

      rows.forEach((item) => {
        // Map photo keys to banner fields based on actual database values
        if (item.photoKey && item.photoUrl) {
          // Handle desktop banner images
          if (item.photoKey.includes('desktop') || item.photoKey.includes('banner')) {
            carouselData.bannerUrl = item.photoUrl;
          }
          // Handle mobile banner images
          else if (item.photoKey.includes('mobile') || item.photoKey.includes('mob')) {
            carouselData.mobBannerUrl = item.photoUrl;
          }
          // Handle thumbnail images
          else if (item.photoKey.includes('thumbnail') || item.photoKey.includes('thumb')) {
            carouselData.bannerUrlThumbnail = item.photoUrl;
          }
          // Default: if no specific key pattern, assign to main banner
          else {
            carouselData.bannerUrl = item.photoUrl;
          }
        }
      });

      return c.json({ data: carouselData }, 200);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            success: false,
            error: "Invalid carousel ID",
            details: error.errors,
          },
          400
        );
      }
      console.error("Error fetching carousel item:", error);
      return c.json(
        { success: false, data: null, message: error.message },
        500
      );
    }
  })

  .post(
    "/",
    requireAuth,
    zValidator("json", createCarouselSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        if (requestData.property) {
          const existingProperty = await db
            .select()
            .from(s.properties)
            .where(eq(s.properties.id, requestData.property))
            .limit(1);

          if (existingProperty.length === 0) {
            return c.json(
              { success: false, data: null, message: "Property not found" },
              404
            );
          }
        }

        const dbData = {
          heading: requestData.heading,
          subHeading: requestData.subHeading || null,
          property: requestData.property,
          weight: requestData.weight,
          slug: requestData.slug || null,
        };
        const [result] = await db.insertAsAdmin(
          authUser.uid,
          s.carousel,
          dbData
        );
        if (!result) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Failed to create carousel item",
            },
            500
          );
        }
        const carouselId = result.id;
        const photoInserts = [];

        if (requestData.bannerUrl) {
          const [photoResult] = await db.insertAsAdmin(authUser.uid, s.photos, {
            photoUrl: requestData.bannerUrl,
            altText: requestData.altText || requestData.heading,
          });
          if (photoResult) {
            photoInserts.push({
              carouselId: carouselId,
              photoId: photoResult.id,
              key: "bannerUrl",
            });
          }
        }

        if (requestData.bannerUrlThumbnail) {
          const [photoResult] = await db.insertAsAdmin(authUser.uid, s.photos, {
            photoUrl: requestData.bannerUrlThumbnail,
            altText: requestData.altText || requestData.heading,
          });
          if (photoResult) {
            photoInserts.push({
              carouselId: carouselId,
              photoId: photoResult.id,
              key: "bannerUrlThumbnail",
            });
          }
        }

        if (requestData.mobBannerUrl) {
          const [photoResult] = await db.insertAsAdmin(authUser.uid, s.photos, {
            photoUrl: requestData.mobBannerUrl,
            altText: requestData.altText || requestData.heading,
          });
          if (photoResult) {
            photoInserts.push({
              carouselId: carouselId,
              photoId: photoResult.id,
              key: "mobBannerUrl",
            });
          }
        }

        if (photoInserts.length > 0) {
          await db.insertAsAdmin(authUser.uid, s.carouselPhotos, photoInserts);
        }

        const createdResult = await db
          .select(carouselSelectFields)
          .from(s.carousel)
          .leftJoin(s.properties, eq(s.carousel.property, s.properties.id))
          .leftJoin(
            s.carouselPhotos,
            eq(s.carousel.id, s.carouselPhotos.carouselId)
          )
          .leftJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
          .where(eq(s.carousel.id, carouselId));

        const carouselData = {
          ...createdResult[0],
          bannerUrl: "",
          bannerUrlThumbnail: "",
          mobBannerUrl: "",
        };

        createdResult.forEach((item) => {
          if (item.photoKey === "bannerUrl" && item.photoUrl) {
            carouselData.bannerUrl = item.photoUrl;
          } else if (item.photoKey === "bannerUrlThumbnail" && item.photoUrl) {
            carouselData.bannerUrlThumbnail = item.photoUrl;
          } else if (item.photoKey === "mobBannerUrl" && item.photoUrl) {
            carouselData.mobBannerUrl = item.photoUrl;
          }
        });

        return c.json({ data: carouselData }, 201);
      } catch (error: any) {
        console.error("Error creating carousel item:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: "Failed to create carousel item",
          },
          500
        );
      }
    }
  )

  .patch(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    zValidator("json", updateCarouselSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const requestData = c.req.valid("json");
        const authUser = c.get("authUser");

        const [existingItem] = await db
          .select()
          .from(s.carousel)
          .where(eq(s.carousel.id, id))
          .limit(1);

        if (!existingItem) {
          return c.json(null, 404);
        }

        if (requestData.property) {
          const propertyExists = await db
            .select()
            .from(s.properties)
            .where(eq(s.properties.id, requestData.property))
            .limit(1);

          if (propertyExists.length === 0) {
            return c.json(
              { success: false, data: null, message: "Property not found" },
              404
            );
          }
        }

        const updateData: any = {};
        if (requestData.heading !== undefined)
          updateData.heading = requestData.heading;
        if (requestData.subHeading !== undefined)
          updateData.subHeading = requestData.subHeading;
        if (requestData.property !== undefined)
          updateData.property = requestData.property;
        if (requestData.weight !== undefined)
          updateData.weight = requestData.weight;
        if (requestData.slug !== undefined) updateData.slug = requestData.slug;

        await db.updateAsAdmin(
          authUser.uid,
          s.carousel,
          updateData,
          eq(s.carousel.id, id)
        );

        if (
          requestData.bannerUrl ||
          requestData.bannerUrlThumbnail ||
          requestData.mobBannerUrl
        ) {
          await db.deleteAsAdmin(
            authUser.uid,
            s.carouselPhotos,
            eq(s.carouselPhotos.carouselId, id)
          );

          const photoInserts = [];

          if (requestData.bannerUrl) {
            const [photoResult] = await db.insertAsAdmin(
              authUser.uid,
              s.photos,
              {
                photoUrl: requestData.bannerUrl,
                altText: requestData.altText || existingItem.heading,
              }
            );
            if (photoResult) {
              photoInserts.push({
                carouselId: id,
                photoId: photoResult.id,
                key: "bannerUrl",
              });
            }
          }

          if (requestData.bannerUrlThumbnail) {
            const [photoResult] = await db.insertAsAdmin(
              authUser.uid,
              s.photos,
              {
                photoUrl: requestData.bannerUrlThumbnail,
                altText: requestData.altText || existingItem.heading,
              }
            );
            if (photoResult)
              photoInserts.push({
                carouselId: id,
                photoId: photoResult.id,
                key: "bannerUrlThumbnail",
              });
          }

          if (requestData.mobBannerUrl) {
            const [photoResult] = await db.insertAsAdmin(
              authUser.uid,
              s.photos,
              {
                photoUrl: requestData.mobBannerUrl,
                altText: requestData.altText || existingItem.heading,
              }
            );
            if (photoResult)
              photoInserts.push({
                carouselId: id,
                photoId: photoResult.id,
                key: "mobBannerUrl",
              });
          }

          if (photoInserts.length > 0) {
            await db.insertAsAdmin(
              authUser.uid,
              s.carouselPhotos,
              photoInserts
            );
          }
        }

        const updatedResult = await db
          .select(carouselSelectFields)
          .from(s.carousel)
          .innerJoin(s.properties, eq(s.carousel.property, s.properties.id))
          .innerJoin(
            s.carouselPhotos,
            eq(s.carousel.id, s.carouselPhotos.carouselId)
          )
          .innerJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
          .where(eq(s.carousel.id, id));
        const carouselRes = updatedResult[0];

        if (!carouselRes) {
          return c.json(null, 404);
        }
        const carouselData: CarouselSelectFields = {
          id: carouselRes.id,
          heading: carouselRes.heading,
          subHeading: carouselRes.subHeading,
          property: carouselRes.property,
          propertyName: carouselRes.propertyName,
          weight: carouselRes.weight,
          slug: carouselRes.slug,
          createdAt: carouselRes.createdAt,
          updatedAt: carouselRes.updatedAt,
          bannerUrl: null,
          bannerUrlThumbnail: null,
          mobBannerUrl: null,
        };

        updatedResult.forEach((item) => {
          if (item.photoKey === "bannerUrl" && item.photoUrl) {
            carouselData.bannerUrl = item.photoUrl;
          } else if (item.photoKey === "bannerUrlThumbnail" && item.photoUrl) {
            carouselData.bannerUrlThumbnail = item.photoUrl;
          } else if (item.photoKey === "mobBannerUrl" && item.photoUrl) {
            carouselData.mobBannerUrl = item.photoUrl;
          }
        });

        return c.json({ data: carouselData }, 200);
      } catch (error: any) {
        console.error("Error updating carousel item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  )

  .delete(
    "/:id",
    requireAuth,
    zValidator("param", idParamSchema),
    async (c) => {
      try {
        const { id } = c.req.valid("param");
        const authUser = c.get("authUser");
        await db.deleteAsAdmin(
          authUser.uid,
          s.carouselPhotos,
          eq(s.carouselPhotos.carouselId, id)
        );

        await db.deleteAsAdmin(authUser.uid, s.carousel, eq(s.carousel.id, id));

        return c.json(
          { success: true, message: "Carousel item deleted successfully" },
          200
        );
      } catch (error: any) {
        console.error("Error deleting carousel item:", error);
        return c.json(
          { success: false, data: null, message: error.message },
          500
        );
      }
    }
  );

export default carousel;
export type CarouselType = typeof carousel;
