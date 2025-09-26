import { createMiddleware } from "hono/factory";

// Field mapping configurations for collections
const LEGACY_TO_NEW_FIELD_MAP = {
  name: "name",
  description: "description",
  heading: "heading",
  slug: "slug",
  weight: "weight",
  hpc: "hpc",
  logo: "logo",
  altText: "altText",
  isActive: "isActive",
  metadata: "meta",
  information: "info",
  faqs: "faqs",
  properties: "properties",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  name: "name",
  description: "description",
  heading: "heading",
  slug: "slug",
  weight: "weight",
  hpc: "hpc",
  logo: "logo",
  altText: "altText",
  isActive: "isActive",
  meta: "metadata",
  info: "information",
  faqs: "faqs",
  properties: "properties",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  id: "id",
};

// Map legacy request to new format
export const mapLegacyCollectionsRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  return mapped;
};

// Map new response to legacy format
export const mapNewCollectionsResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleCollectionToLegacy);
  }

  return mapSingleCollectionToLegacy(newData);
};

const mapSingleCollectionToLegacy = (collection: any) => {
  if (!collection) return collection;

  const mapped: any = {};

  Object.keys(collection).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = collection[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else if (key === "info") {
      const info = collection.info?.[0] || null;
      if (info) {
        mapped.information = {
          title: info.title,
          description: info.content,
        };
      }
    } else if (key == "properties") {
      // Special handling for properties to match legacy format
      mapped[legacyKey] = collection[key].map((property: any) => ({
        ...property,
        address_details: {
          address: property.address || "",
          latitude: property.latitude || "",
          longitude: property.longitude || "",
          map_location: property.mapLink || "",
          area_name: property.area || "",
          area_id: property.areaId || "",
          area_slug: property.areaSlug || "",
          city_name: property.city || "",
          city_id: property.cityId || "",
          city_slug: property.citySlug || "",
          state_name: property.state || "",
          state_id: property.stateId || "",
          state_slug: property.stateSlug || "",
          village: property.village || "",
          landmark_1: property.landmark1 || "",
          pincode: property.pincode || "",
        },
        price_detail: {
          gst: property.defaultGstPercentage?.toString() || "18",
          insf_commition: property.commissionPercentage?.toString() || "12",
          security_deposit: property.securityDeposit?.toString() || "0",
          instafarms_discount_percentage: "0",
          groupbyday: property.daywisePrice ? 1 : 0,
          weekPrice: [
            {
              day: "Monday",
              price: property.mondayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.mondayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.mondayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.mondayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.mondayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.mondayDiscount?.toString() || "",
            },
            {
              day: "Tuesday",
              price: property.tuesdayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.tuesdayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.tuesdayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.tuesdayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.tuesdayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.tuesdayDiscount?.toString() || "",
            },
            {
              day: "Wednesday",
              price: property.wednesdayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.wednesdayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.wednesdayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.wednesdayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.wednesdayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.wednesdayDiscount?.toString() || "",
            },
            {
              day: "Thursday",
              price: property.thursdayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.thursdayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.thursdayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.thursdayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.thursdayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.thursdayDiscount?.toString() || "",
            },
            {
              day: "Friday",
              price: property.fridayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.fridayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.fridayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.fridayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.fridayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.fridayDiscount?.toString() || "",
            },
            {
              day: "Saturday",
              price: property.saturdayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.saturdayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.saturdayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.saturdayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.saturdayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.saturdayDiscount?.toString() || "",
            },
            {
              day: "Sunday",
              price: property.sundayPrice?.toString() || "0",
              extra_guest_price_adult:
                property.sundayAdultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                property.sundayChildExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                property.sundayInfantExtraGuestCharge?.toString() || "0",
              base_guest_count:
                property.sundayBaseGuestCount?.toString() ||
                property.baseGuestCount?.toString() ||
                "0",
              owner_discount: property.sundayDiscount?.toString() || "",
            },
          ],
          datePrice:
            property.specialDates?.map((date: any) => ({
              date: date.date,
              price: date.price?.toString() || "0",
              extra_guest_price_adult:
                date.adultExtraGuestCharge?.toString() || "0",
              extra_guest_price_child:
                date.childExtraGuestCharge?.toString() || "0",
              extra_guest_price_infant:
                date.infantExtraGuestCharge?.toString() || "0",
              base_guest_count: date.baseGuestCount?.toString() || "0",
              owner_discount: date.discount?.toString() || "",
            })) || [],
        },
        property_code_name: property.propertyCodeName || "",
        gallery: property.gallery.map((g: any) => ({
          ...g,
          unique_id: g.id,
          gallery_id: g.id,
        })),
      }));
    } else {
      mapped[legacyKey] = collection[key];
    }
  });

  return mapped;
};

// Middleware to handle legacy collections API compatibility
export const legacyCollectionsMapper = createMiddleware<{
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
      const mappedBody = mapLegacyCollectionsRequestToNew(originalBody);

      c.req = new Request(c.req.url, {
        method: c.req.method,
        headers: c.req.headers,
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
      const legacyData = mapNewCollectionsResponseToLegacy(response.data);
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
