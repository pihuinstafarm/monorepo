import { Hono } from "hono";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import {
  eq,
  and,
  gte,
  lte,
  desc,
  asc,
  inArray,
  or,
} from "@repo/db/drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { legacyPropertiesMapper } from "../middleware/mappers/properties.ts";
import { listingService } from "@repo/services/listing-service";

const createPropertySchema = z.object({
  propertyName: z.string(),
  heading: z.string().min(1, "Heading is required"),
  propertyCode: z.string(),
  propertyCodeName: z.string().optional(),
  allowCallBooking: z.boolean().default(false),
  allowEnquiry: z.boolean().default(false),
  allowOnlineBooking: z.boolean().default(false),
  commissionPercentage: z.number().min(0).max(100).default(0),
  securityDeposit: z.number().min(0).default(0),

  weekdayPrice: z.number().min(0).optional(),
  weekdayAdultExtraGuestCharge: z.number().min(0).optional(),
  weekdayChildExtraGuestCharge: z.number().min(0).optional(),
  weekdayInfantExtraGuestCharge: z.number().min(0).optional(),
  weekdayBaseGuestCount: z.number().min(0).optional(),
  weekdayDiscount: z.number().min(0).optional(),

  weekendPrice: z.number().min(0).optional(),
  weekendAdultExtraGuestCharge: z.number().min(0).optional(),
  weekendChildExtraGuestCharge: z.number().min(0).optional(),
  weekendInfantExtraGuestCharge: z.number().min(0).optional(),
  weekendBaseGuestCount: z.number().min(0).optional(),
  weekendDiscount: z.number().min(0).optional(),

  // Day-wise pricing
  daywisePrice: z.boolean().optional(),
  mondayPrice: z.number().min(0).optional(),
  mondayAdultExtraGuestCharge: z.number().min(0).optional(),
  mondayChildExtraGuestCharge: z.number().min(0).optional(),
  mondayInfantExtraGuestCharge: z.number().min(0).optional(),
  mondayBaseGuestCount: z.number().min(0).optional(),
  mondayDiscount: z.number().min(0).optional(),

  tuesdayPrice: z.number().min(0).optional(),
  tuesdayAdultExtraGuestCharge: z.number().min(0).optional(),
  tuesdayChildExtraGuestCharge: z.number().min(0).optional(),
  tuesdayInfantExtraGuestCharge: z.number().min(0).optional(),
  tuesdayBaseGuestCount: z.number().min(0).optional(),
  tuesdayDiscount: z.number().min(0).optional(),

  wednesdayPrice: z.number().min(0).optional(),
  wednesdayAdultExtraGuestCharge: z.number().min(0).optional(),
  wednesdayChildExtraGuestCharge: z.number().min(0).optional(),
  wednesdayInfantExtraGuestCharge: z.number().min(0).optional(),
  wednesdayBaseGuestCount: z.number().min(0).optional(),
  wednesdayDiscount: z.number().min(0).optional(),

  thursdayPrice: z.number().min(0).optional(),
  thursdayAdultExtraGuestCharge: z.number().min(0).optional(),
  thursdayChildExtraGuestCharge: z.number().min(0).optional(),
  thursdayInfantExtraGuestCharge: z.number().min(0).optional(),
  thursdayBaseGuestCount: z.number().min(0).optional(),
  thursdayDiscount: z.number().min(0).optional(),

  fridayPrice: z.number().min(0).optional(),
  fridayAdultExtraGuestCharge: z.number().min(0).optional(),
  fridayChildExtraGuestCharge: z.number().min(0).optional(),
  fridayInfantExtraGuestCharge: z.number().min(0).optional(),
  fridayBaseGuestCount: z.number().min(0).optional(),
  fridayDiscount: z.number().min(0).optional(),

  saturdayPrice: z.number().min(0).optional(),
  saturdayAdultExtraGuestCharge: z.number().min(0).optional(),
  saturdayChildExtraGuestCharge: z.number().min(0).optional(),
  saturdayInfantExtraGuestCharge: z.number().min(0).optional(),
  saturdayBaseGuestCount: z.number().min(0).optional(),
  saturdayDiscount: z.number().min(0).optional(),

  sundayPrice: z.number().min(0).optional(),
  sundayAdultExtraGuestCharge: z.number().min(0).optional(),
  sundayChildExtraGuestCharge: z.number().min(0).optional(),
  sundayInfantExtraGuestCharge: z.number().min(0).optional(),
  sundayBaseGuestCount: z.number().min(0).optional(),
  sundayDiscount: z.number().min(0).optional(),

  // Property details
  bedroomCount: z.number().min(0).optional(),
  bathroomCount: z.number().min(0).optional(),
  doubleBedCount: z.number().min(0).optional(),
  singleBedCount: z.number().min(0).optional(),
  mattressCount: z.number().min(0).optional(),
  baseGuestCount: z.number().min(0).optional(),
  maxGuestCount: z.number().min(0).optional(),
  bookingType: z.string().optional(),
  defaultGstPercentage: z.number().min(0).max(100).optional(),
  checkinTime: z.string().optional(),
  checkoutTime: z.string().optional(),

  // Location
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  mapLink: z.string().optional(),
  address: z.string().optional(),
  areaId: z.string().uuid().optional(),
  cityId: z.string().uuid().optional(),
  stateId: z.string().uuid().optional(),
  pincode: z.string().optional(),
  propertyTypeId: z.string().uuid().optional(),
  slug: z.string().optional(),
  showOnInstafarms: z.boolean().optional(),
  weight: z.number().min(0).default(0),
  isDisabled: z.boolean().optional(),

  // External sync
  jarvisSyncPropertyId: z.string().optional(),

  faqs: z.array(z.any()).optional(),
  meta: z.record(z.any()).optional(),

  amenities: z
    .array(
      z.object({
        id: z.string().uuid(),
      })
    )
    .optional(),

  activities: z
    .array(
      z.object({
        id: z.string().uuid(),
      })
    )
    .optional(),
  sections: z
    .array(
      z.object({
        sectionType: z.string(),
        content: z.string(),
      })
    )
    .optional(),
  safetyHygiene: z
    .array(
      z.object({
        id: z.string().uuid(),
      })
    )
    .optional(),

  // Special dates
  specialDates: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        date: z.string(),
        price: z.number().min(0).optional(),
        adultExtraGuestCharge: z.number().min(0).optional(),
        childExtraGuestCharge: z.number().min(0).optional(),
        infantExtraGuestCharge: z.number().min(0).optional(),
        baseGuestCount: z.number().min(0).optional(),
        discount: z.number().min(0).max(100).optional(),
      })
    )
    .optional(),

  // User relationships
  owner: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),

  manager: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),

  caretaker: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),

  // Plans
  discountPlan: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),

  shortTermCancellationPlan: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),

  longTermCancellationPlan: z
    .object({
      id: z.string().uuid(),
    })
    .optional(),
  spaces: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string(),
      photo: z.string(),
      title: z.string(),
      description: z.string(),
    })
  ),
  // Gallery
  gallery: z
    .array(
      z.object({
        id: z.string().optional(),
        url: z.string(),
        name: z.string().optional(),
        order: z.number().optional(),
        altText: z.string().optional(),
        cover: z.number().optional(),
        waterMarked: z.boolean().optional(),
        tag: z.string().optional(),
      })
    )
    .optional(),

  // Blocked dates
  bookedDates: z.array(z.string()).optional(),
});

const updatePropertySchema = createPropertySchema.partial();

const searchPropertySchema = z.object({
  location: z.string().optional(),
  startdate: z.string().optional(),
  enddate: z.string().optional(),
  GuestCount: z.number().min(0).default(0),
  attributes: z.string().optional(),
});

const paginationSchema = z.object({
  LastDocument: z.any().nullish(),
  fetchAgain: z.boolean().default(false),
  moveTo: z.any().optional(),
  orderBy: z.string().default("weight"),
  pageNumber: z.number().min(1).default(1),
  perPage: z.number().min(1).max(1000).default(1000),
  searchBy: z.string().nullish(),
  searchKey: z.string().nullish(),
  totalPages: z.number().min(0).default(0),
  sortorder: z.enum(["asc", "desc"]).default("desc"),
});

const propertyIdParamSchema = z.object({ id: z.string().uuid() });
const routes = new Hono();
// --- GET all properties
const properties = routes
  // Apply legacy mapper middleware to all routes
  .use("*", legacyPropertiesMapper)

  .get("/", requireAuth, async (c) => {
    try {
      const result = await db
        .select()
        .from(s.propertyDetailView)
        .orderBy(desc(s.propertyDetailView.weight));
      return c.json({ data: result });
    } catch (error: any) {
      console.error("Error fetching properties:", error);
      return c.json(
        {
          success: false,
          data: null,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  })

  // --- GET property by ID
  .get("/:id", zValidator("param", propertyIdParamSchema), async (c) => {
    const { id } = c.req.valid("param");
    try {
      const propertyResult = await db
        .select()
        .from(s.propertyDetailView)
        .where(eq(s.propertyDetailView.id, id))
        .limit(1);
      if (propertyResult.length === 0) return c.json(null, 404);
      const property = propertyResult[0];

      // Return property with all its relationships from the view
      return c.json({ data: property });
    } catch (error: any) {
      console.error("Error fetching property:", error);
      return c.json(null, 404);
    }
  })

  // POST create property
  .post(
    "/",
    requireAuth,
    zValidator("json", createPropertySchema),
    async (c) => {
      try {
        const data = c.req.valid("json");
        const authUser = c.get("authUser");
        const propertyCode = data.propertyCode;

        // Check if property code already exists
        if (propertyCode) {
          const existing = await db
            .select({ id: s.properties.id })
            .from(s.properties)
            .where(eq(s.properties.propertyCode, propertyCode))
            .limit(1);
          if (existing.length > 0)
            return c.json(
              {
                success: false,
                data: null,
                message: `Property code '${propertyCode}' already exists.`,
              },
              409
            );
        }

        const {
          amenities,
          activities,
          safetyHygiene,
          specialDates,
          owner,
          manager,
          caretaker,
          discountPlan,
          shortTermCancellationPlan,
          longTermCancellationPlan,
          gallery,
          bookedDates,
          spaces,
          ...propertyData
        } = data;

        // Create the property
        const result = await db.insertAsAdmin(
          authUser.uid,
          s.properties,
          propertyData
        );
        if (!result.length) return c.json(null, 409);

        const propertyId = result[0]!.id;

        if (amenities && amenities.length > 0) {
          const amenityRelations = amenities.map((amenity) => ({
            propertyId,
            amenityId: amenity.id,
          }));
          await db.insertAsAdmin(
            authUser.uid,
            s.amenitiesOnProperties,
            amenityRelations
          );
        }

        if (activities && activities.length > 0) {
          const activityRelations = activities.map((activity) => ({
            propertyId,
            activityId: activity.id,
          }));
          await db.insertAsAdmin(
            authUser.uid,
            s.activitiesOnProperties,
            activityRelations
          );
        }

        if (safetyHygiene && safetyHygiene.length > 0) {
          const safetyRelations = safetyHygiene.map((safety) => ({
            propertyId,
            safetyHygieneId: safety.id,
          }));
          await db.insertAsAdmin(
            authUser.uid,
            s.safetyHygieneOnProperties,
            safetyRelations
          );
        }

        if (specialDates && specialDates.length > 0) {
          const specialDateData = specialDates.map((date) => ({
            propertyId,
            date: date.date,
            price: date.price,
            adultExtraGuestCharge: date.adultExtraGuestCharge,
            childExtraGuestCharge: date.childExtraGuestCharge,
            infantExtraGuestCharge: date.infantExtraGuestCharge,
            baseGuestCount: date.baseGuestCount,
            discount: date.discount,
          }));
          await db.insertAsAdmin(authUser.uid, s.specialDates, specialDateData);
        }

        if (owner) {
          await db.insertAsAdmin(authUser.uid, s.ownersOnProperties, {
            propertyId,
            ownerId: owner.id,
          });
        }

        if (manager) {
          await db.insertAsAdmin(authUser.uid, s.managersOnProperties, {
            propertyId,
            managerId: manager.id,
          });
        }

        if (caretaker) {
          await db.insertAsAdmin(authUser.uid, s.caretakersOnProperties, {
            propertyId,
            caretakerId: caretaker.id,
          });
        }

        if (discountPlan) {
          await db.insertAsAdmin(authUser.uid, s.propertyDiscountPlans, {
            propertyId,
            discountPlanId: discountPlan.id,
          });
        }

        if (shortTermCancellationPlan) {
          await db.insertAsAdmin(authUser.uid, s.propertyCancellationPlans, {
            propertyId,
            cancellationPlanId: shortTermCancellationPlan.id,
          });
        }

        if (longTermCancellationPlan) {
          await db.insertAsAdmin(authUser.uid, s.propertyCancellationPlans, {
            propertyId,
            cancellationPlanId: longTermCancellationPlan.id,
          });
        }

        if (bookedDates && bookedDates.length > 0) {
          const blockedDateData = bookedDates.map((date) => ({
            propertyId,
            blockedDate: date,
          }));
          await db.insertAsAdmin(authUser.uid, s.blockedDates, blockedDateData);
        }
        if (spaces && spaces.length > 0) {
          const photos = await db.insertAsAdmin(
            authUser.uid,
            s.photos,
            spaces.map((space) => ({
              photoUrl: space.photo,
              altText: space.name,
            }))
          );
          const spaceRelations = spaces.map((space, index) => ({
            propertyId,
            spaceId: space.id,
            name: space.name,
            photo: photos[index]?.id,
            title: space.title,
            description: space.description,
          }));

          await db.insertAsAdmin(
            authUser.uid,
            s.spaceProperties,
            spaceRelations
          );
        }

        const [created] = await db
          .select()
          .from(s.propertyDetailView)
          .where(eq(s.propertyDetailView.id, propertyId))
          .limit(1);
        if (!created) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Property not found after creation",
            },
            404
          );
        }
        return c.json(
          {
            data: created,
            success: true,
          },
          201
        );
      } catch (error: any) {
        console.error("Error creating property:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: error?.message || "Unknown error",
          },
          500
        );
      }
    }
  )

  .patch(
    "/:id",
    requireAuth,
    zValidator("param", propertyIdParamSchema),
    zValidator("json", updatePropertySchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const data = c.req.valid("json");
      const authUser = c.get("authUser");

      try {
        const existing = await db
          .select()
          .from(s.properties)
          .where(eq(s.properties.id, id))
          .limit(1);
        if (existing.length === 0) return c.json(null, 404);

        // Extract relationship data
        const {
          amenities,
          activities,
          safetyHygiene,
          specialDates,
          owner,
          manager,
          caretaker,
          discountPlan,
          shortTermCancellationPlan,
          longTermCancellationPlan,
          gallery,
          bookedDates,
          spaces,
          ...propertyData
        } = data;

        const merged = { ...existing[0], ...propertyData };
        await db.updateAsAdmin(
          authUser.uid,
          s.properties,
          merged as any,
          eq(s.properties.id, id)
        );

        if (amenities !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.amenitiesOnProperties,
            eq(s.amenitiesOnProperties.propertyId, id)
          );

          if (amenities.length > 0) {
            const amenityRelations = amenities.map((amenity) => ({
              propertyId: id,
              amenityId: amenity.id,
            }));
            await db.insertAsAdmin(
              authUser.uid,
              s.amenitiesOnProperties,
              amenityRelations
            );
          }
        }

        if (activities !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.activitiesOnProperties,
            eq(s.activitiesOnProperties.propertyId, id)
          );

          if (activities.length > 0) {
            const activityRelations = activities.map((activity) => ({
              propertyId: id,
              activityId: activity.id,
            }));
            await db.insertAsAdmin(
              authUser.uid,
              s.activitiesOnProperties,
              activityRelations
            );
          }
        }

        if (safetyHygiene !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.safetyHygieneOnProperties,
            eq(s.safetyHygieneOnProperties.propertyId, id)
          );

          if (safetyHygiene.length > 0) {
            const safetyRelations = safetyHygiene.map((safety) => ({
              propertyId: id,
              safetyHygieneId: safety.id,
            }));
            await db.insertAsAdmin(
              authUser.uid,
              s.safetyHygieneOnProperties,
              safetyRelations
            );
          }
        }

        if (specialDates !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.specialDates,
            eq(s.specialDates.propertyId, id)
          );

          if (specialDates.length > 0) {
            const specialDateData = specialDates.map((date) => ({
              propertyId: id,
              date: date.date,
              price: date.price,
              adultExtraGuestCharge: date.adultExtraGuestCharge,
              childExtraGuestCharge: date.childExtraGuestCharge,
              infantExtraGuestCharge: date.infantExtraGuestCharge,
              baseGuestCount: date.baseGuestCount,
              discount: date.discount,
            }));
            await db.insertAsAdmin(
              authUser.uid,
              s.specialDates,
              specialDateData
            );
          }
        }

        if (owner !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.ownersOnProperties,
            eq(s.ownersOnProperties.propertyId, id)
          );

          if (owner) {
            await db.insertAsAdmin(authUser.uid, s.ownersOnProperties, {
              propertyId: id,
              ownerId: owner.id,
            });
          }
        }

        if (manager !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.managersOnProperties,
            eq(s.managersOnProperties.propertyId, id)
          );

          if (manager) {
            await db.insertAsAdmin(authUser.uid, s.managersOnProperties, {
              propertyId: id,
              managerId: manager.id,
            });
          }
        }

        if (caretaker !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.caretakersOnProperties,
            eq(s.caretakersOnProperties.propertyId, id)
          );

          if (caretaker) {
            await db.insertAsAdmin(authUser.uid, s.caretakersOnProperties, {
              propertyId: id,
              caretakerId: caretaker.id,
            });
          }
        }

        if (discountPlan !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.propertyDiscountPlans,
            eq(s.propertyDiscountPlans.propertyId, id)
          );

          if (discountPlan) {
            await db.insertAsAdmin(authUser.uid, s.propertyDiscountPlans, {
              propertyId: id,
              discountPlanId: discountPlan.id,
            });
          }
        }

        if (
          shortTermCancellationPlan !== undefined ||
          longTermCancellationPlan !== undefined
        ) {
          await db.deleteAsUser(
            authUser.uid,
            s.propertyCancellationPlans,
            eq(s.propertyCancellationPlans.propertyId, id)
          );

          if (shortTermCancellationPlan) {
            await db.insertAsAdmin(authUser.uid, s.propertyCancellationPlans, {
              propertyId: id,
              cancellationPlanId: shortTermCancellationPlan.id,
            });
          }

          if (longTermCancellationPlan) {
            await db.insertAsAdmin(authUser.uid, s.propertyCancellationPlans, {
              propertyId: id,
              cancellationPlanId: longTermCancellationPlan.id,
            });
          }
        }

        // Handle blocked dates - delete and recreate
        if (bookedDates !== undefined) {
          await db.deleteAsUser(
            authUser.uid,
            s.blockedDates,
            eq(s.blockedDates.propertyId, id)
          );

          if (bookedDates.length > 0) {
            const blockedDateData = bookedDates.map((date) => ({
              propertyId: id,
              blockedDate: date,
            }));
            await db.insertAsAdmin(
              authUser.uid,
              s.blockedDates,
              blockedDateData
            );
          }
        }

        if (spaces !== undefined) {
          await db.deleteAsAdmin(
            authUser.uid,
            s.spaceProperties,
            eq(s.spaceProperties.propertyId, id)
          );

          if (spaces.length > 0) {
            const photos = await db.insertAsAdmin(
              authUser.uid,
              s.photos,
              spaces.map((space) => ({
                photoUrl: space.photo,
                altText: space.name,
                propertyId: id,
              }))
            );
            const spaceRelations = spaces.map((space, index) => ({
              propertyId: id,
              spaceId: space.id,
              name: space.name,
              photo: photos[index]?.id,
              title: space.title,
              description: space.description,
            }));

            await db.insertAsAdmin(
              authUser.uid,
              s.spaceProperties,
              spaceRelations
            );
          }
        }

        const [updated] = await db
          .select()
          .from(s.propertyDetailView)
          .where(eq(s.propertyDetailView.id, id))
          .limit(1);

        if (!updated) {
          return c.json(
            {
              success: false,
              data: null,
              message: "Property not found",
            },
            404
          );
        }
        return c.json(
          {
            data: updated,
            success: true,
          },
          200
        );
      } catch (error: any) {
        console.error("Error updating property:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: error?.message || "Unknown error",
          },
          500
        );
      }
    }
  )

  // --- DELETE property
  .delete(
    "/:id",
    requireAuth,
    zValidator("param", propertyIdParamSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const authUser = c.get("authUser");
      try {
        const existing = await db
          .select({ id: s.properties.id })
          .from(s.properties)
          .where(eq(s.properties.id, id))
          .limit(1);
        if (existing.length === 0) return c.json(null, 404);
        await db.deleteAsAdmin(
          authUser.uid,
          s.properties,
          eq(s.properties.id, id)
        );
        return c.text("", 200);
      } catch (error: any) {
        console.error("Error deleting property:", error);
        return c.json(
          {
            success: false,
            data: null,
            message: error?.message || "Unknown error",
          },
          500
        );
      }
    }
  )

  //  GET all properties by owner phone
  .get("/byOwner/:ownerPhone", async (c) => {
    const ownerPhone = c.req.param("ownerPhone");
    try {
      const properties = await db
        .select({
          id: s.ownersOnProperties.propertyId,
        })
        .from(s.ownersOnProperties)
        .innerJoin(s.users, eq(s.ownersOnProperties.ownerId, s.users.id))
        .where(eq(s.users.mobileNumber, ownerPhone));

      if (properties.length === 0) {
        return c.json(
          {
            success: false,
            data: null,
            message: "No properties found for this owner",
          },
          404
        );
      }

      const propertyIds = properties.map((p) => p.id);
      const finalResult = await db
        .select()
        .from(s.propertyDetailView)
        .where(inArray(s.propertyDetailView.id, propertyIds))
        .orderBy(desc(s.propertyDetailView.weight));

      return c.json({
        data: finalResult,
      });
    } catch (error: any) {
      console.error("Error fetching properties by owner:", error);
      return c.json(
        {
          success: false,
          data: null,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  })

  // POST search properties
  // .post("/search", zValidator("json", searchPropertySchema), async (c) => {
  //   try {
  //     const { location, startdate, enddate, GuestCount } = c.req.valid("json");

  //     let baseQuery = db.select().from(s.propertyDetailView).$dynamic();
  //     const conditions: any[] = [
  //       gte(s.propertyDetailView.maxGuestCount, GuestCount || 0),
  //     ];
      
  //     if (location) {
  //       const locationArray = location.split(",");
        
  //       const locationIds = await db
  //         .select({ areaId: s.areas.id })
  //         .from(s.areas)
  //         .where(inArray(s.areas.slug, locationArray));
          
  //       conditions.push(
  //         inArray(
  //           s.propertyDetailView.areaId,
  //           locationIds.map((l) => l.areaId)
  //         )
  //       );
  //     }
      
  //     const result = await baseQuery
  //       .where(and(...conditions))
  //       .orderBy(desc(s.propertyDetailView.weight));

  //     const filteredResult = [];
  //     if (startdate && enddate) {
  //       for (const property of result) {
  //         const bookings = await db
  //           .select()
  //           .from(s.bookings)
  //           .where(
  //             and(
  //               eq(s.bookings.propertyId, property.id),
  //               or(
  //                 and(
  //                   gte(s.bookings.checkinDate, startdate),
  //                   lte(s.bookings.checkinDate, enddate)
  //                 ),

  //                 and(
  //                   gte(s.bookings.checkoutDate, startdate),
  //                   lte(s.bookings.checkoutDate, enddate)
  //                 ),
  //                 and(
  //                   lte(s.bookings.checkinDate, startdate),
  //                   gte(s.bookings.checkoutDate, enddate)
  //                 )
  //               )
  //             )
  //           );
            
  //         if (bookings.length === 0) {
  //           filteredResult.push(property);
  //         }
  //       }
  //     } else {
  //       filteredResult.push(...result);
  //     }
      
  //     return c.json({ success: true, data: filteredResult });
  //   } catch (error: any) {
  //     console.error("Error searching properties:", error);
  //     return c.json(
  //       {
  //         success: false,
  //         data: null,
  //         message: error?.message || "Unknown error",
  //       },
  //       500
  //     );
  //   }
  // })
  .post("/search", optionalAuth, zValidator("json", searchPropertySchema), async (c) => {
    try {
      const { location, startdate, enddate, GuestCount } = c.req.valid("json");
      const authUser = c.get("authUser");

      let baseQuery = db.select().from(s.propertyDetailView).$dynamic();
      const conditions: any[] = [
        gte(s.propertyDetailView.maxGuestCount, GuestCount || 0),
      ];
      
      if (location) {
        const locationArray = location.split(",");
        
        const locationIds = await db
          .select({ areaId: s.areas.id })
          .from(s.areas)
          .where(inArray(s.areas.slug, locationArray));
          
        conditions.push(
          inArray(
            s.propertyDetailView.areaId,
            locationIds.map((l) => l.areaId)
          )
        );
      }
      
      const result = await baseQuery
        .where(and(...conditions))
        .orderBy(desc(s.propertyDetailView.weight));

      const filteredResult = [];
      if (startdate && enddate) {
        for (const property of result) {
          const bookings = await db
            .select()
            .from(s.bookings)
            .where(
              and(
                eq(s.bookings.propertyId, property.id),
                or(
                  and(
                    gte(s.bookings.checkinDate, startdate),
                    lte(s.bookings.checkinDate, enddate)
                  ),

                  and(
                    gte(s.bookings.checkoutDate, startdate),
                    lte(s.bookings.checkoutDate, enddate)
                  ),
                  and(
                    lte(s.bookings.checkinDate, startdate),
                    gte(s.bookings.checkoutDate, enddate)
                  )
                )
              )
            );
            
          if (bookings.length === 0) {
            filteredResult.push(property);
          }
        }
      } else {
        filteredResult.push(...result);
      }

      // Log search query if we have search parameters
      if (location || GuestCount > 0) {
        try {
          const searchQuery = await listingService.createSearchQuery({
            listingUserId: authUser?.uid || undefined, // null if user not logged in
            location: location || undefined,
            guestCount: GuestCount > 0 ? GuestCount : undefined,
          });

          // Update with results count
          if (searchQuery) {
            await listingService.updateSearchQueryResults(searchQuery.id, filteredResult.length);
          }
        } catch (searchLogError) {
          // Don't fail the search if logging fails
          console.error("Failed to log search query:", searchLogError);
        }
      }
      
      return c.json({ success: true, data: filteredResult });
    } catch (error: any) {
      console.error("Error searching properties:", error);
      return c.json(
        {
          success: false,
          data: null,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  })


  // --- POST paginate properties ---
  .post("/paginate", zValidator("json", paginationSchema), async (c) => {
    try {
      const requestData = c.req.valid("json");
      const {
        perPage = 1000,
        orderBy = "weight",
        searchBy,
        searchKey,
        pageNumber,
        sortorder = "desc",
      } = requestData;
      let baseQuery = db.select().from(s.propertyDetailView).$dynamic();

      if (searchBy && searchKey) {
        if (searchBy === "propertyName") {
          baseQuery = baseQuery.where(
            eq(s.propertyDetailView.propertyName, searchKey)
          );
        } else if (searchBy === "propertyCode") {
          baseQuery = baseQuery.where(
            eq(s.propertyDetailView.propertyCode, searchKey)
          );
        } else if (searchBy === "location") {
          baseQuery = baseQuery.where(
            inArray(s.propertyDetailView.areaId, searchKey.split(","))
          );
        } else if (
          searchBy === "areaSlug" ||
          searchBy === "address_details.area_slug"
        ) {
          const areaIds = await db
            .select({ areaId: s.areas.id })
            .from(s.areas)
            .where(eq(s.areas.slug, searchKey));
          // console.log("Area IDs found:", areaIds);
          baseQuery = baseQuery.where(
            inArray(
              s.propertyDetailView.areaId,
              areaIds.map((a) => a.areaId)
            )
          );
        } else if (searchBy === "slug") {
          baseQuery = baseQuery.where(
            eq(s.propertyDetailView.slug, searchKey)
          );
        }
      }

      if (pageNumber && perPage) {
        const offset = (pageNumber - 1) * perPage;
        baseQuery = baseQuery.offset(offset).limit(perPage);
      }

      const result = await baseQuery;
      
      // ISSUE_PIYUSH: Temporarily slice result to 1-2 elements to test if large payloads cause build issues
      // const slicedResult = Array.isArray(result) ? result.slice(0, 1) : result;
      
      return c.json({
        success: true,
        data: result,
        totalCount: result.length,
        message: "Properties paginated successfully",
      });
    } catch (error: any) {
      console.error("Error paginating properties:", error);
      return c.json(
        {
          success: false,
          data: null,
          message: error?.message || "Unknown error",
        },
        500
      );
    }
  });

export default properties;
