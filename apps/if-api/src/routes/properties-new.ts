import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { requireAuth } from "../middleware/auth.ts";
import PropertyService from "@repo/services/property-service";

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
  .get("/", requireAuth, async (c) => {
    try {
      const result = await PropertyService.getAllProperties();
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
      const property = await PropertyService.getPropertyById(id);
      if (!property)
        return c.json(
          {
            data: null,
            success: false,
          },
          404
        );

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
          const exists =
            await PropertyService.checkPropertyCodeExists(propertyCode);
          await PropertyService.checkPropertyCodeExists(propertyCode);
          if (exists) {
            return c.json(
              {
                success: false,
                data: null,
                message: `Property code '${propertyCode}' already exists.`,
              },
              409
            );
          }
        }

        const created = await PropertyService.createProperty(
          data,
          authUser.uid
        );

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
        const updated = await PropertyService.updateProperty(
          id,
          data,
          authUser.uid
        );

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
        await PropertyService.deleteProperty(id, authUser.uid);
        return c.text("", 200);
      } catch (error: any) {
        if (error.message === "Property not found") {
          return c.json(null, 404);
        }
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
      const result =
        await PropertyService.getPropertiesByOwnerPhone(ownerPhone);

      if (result.length === 0) {
        return c.json(
          {
            success: false,
            data: null,
            message: "No properties found for this owner",
          },
          404
        );
      }

      return c.json({
        data: result,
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
  .post(
    "/search",
    requireAuth,
    zValidator("json", searchPropertySchema),
    async (c) => {
      try {
        const searchData = c.req.valid("json");
        const result = await PropertyService.searchProperties(searchData);

        console.log(`Found ${result.length} properties matching the criteria`);
        return c.json({ success: true, data: result });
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
    }
  )

  // --- POST paginate properties ---
  .post(
    "/paginate",
    requireAuth,
    zValidator("json", paginationSchema),
    async (c) => {
      try {
        const requestData = c.req.valid("json");
        const result = await PropertyService.paginateProperties(requestData);

        return c.json({
          success: true,
          data: result.data,
          totalCount: result.totalCount,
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
    }
  );

export default properties;
