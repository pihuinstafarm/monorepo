import { createMiddleware } from "hono/factory";

// Field mapping configurations for properties
const LEGACY_TO_NEW_FIELD_MAP = {
  name: "propertyName",
  code_name: "propertyCodeName",
  jarvis_sync_id: "jarvisSyncPropertyId",
  booking_btn: "allowOnlineBooking",
  enquiry_btn: "allowEnquiry",
  type: "propertyTypeName",
  base_guest_count: "baseGuestCount",
  max_guest_count: "maxGuestCount",
  bedroom_count: "bedroomCount",
  bathroom_count: "bathroomCount",
  double_bed_count: "doubleBedCount",
  check_in_time: "checkinTime",
  check_out_time: "checkoutTime",
  show_spaces: "showSpaces",
  booking_cancellation_policy: "bookingCancellationPolicy",
  home_rules_truths: "homeRulesTruths",
  explore_your_stay: "exploreYourStay",
  meta_description: "metaDescription",
  property_slug: "slug",
  property_code_name: "propertyCodeName",
  address_details: "addressDetails",
  price_detail: "priceDetail",
  plans: "plans",
  status: "showOnInstafarms",
  weight: "weight",
  rooms: "spaces",
  bookedDates: "bookedDates",
  gallery: "gallery",
  amenities: "amenities",
  safety_hygiene: "safetyHygiene",
  faqs: "faqs",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  propertyName: "name",
  heading: "heading",
  propertyCode: "code_name",
  propertyCodeName: "property_code_name",
  jarvisSyncPropertyId: "jarvis_sync_id",
  allowOnlineBooking: "booking_btn",
  allowEnquiry: "enquiry_btn",
  propertyTypeName: "type",
  baseGuestCount: "base_guest_count",
  maxGuestCount: "max_guest_count",
  bedroomCount: "bedroom_count",
  bathroomCount: "bathroom_count",
  doubleBedCount: "double_bed_count",
  checkinTime: "check_in_time",
  checkoutTime: "check_out_time",
  showSpaces: "show_spaces",
  description: "description",
  bookingCancellationPolicy: "booking_cancellation_policy",
  homeRulesTruths: "home_rules_truths",
  exploreYourStay: "explore_your_stay",
  metaDescription: "meta_description",
  slug: "slug",
  weight: "weight",
  showOnInstafarms: "status",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  addressDetails: "address_details",
  priceDetail: "price_detail",
  plans: "plans",
  spaces: "rooms",
  bookedDates: "bookedDates",
  gallery: "gallery",
  amenities: "amenities",
  safetyHygiene: "safety_hygiene",
  faqs: "faqs",
  manager: "manager",
  caretaker: "caretaker",
  owner: "owner",
  // Fields that remain the same
  id: "id",
  // Cover fields
  cover_1: "cover_1",
  cover_2: "cover_2",
  cover_3: "cover_3",
  cover_4: "cover_4",
  cover_5: "cover_5",
  featured_image: "featured_image",
  listed_by: "listed_by",
};

// Map legacy request to new format
export const mapLegacyPropertiesRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;

  const mapped: any = {};

  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });
  if (mapped.searchBy && mapped.searchBy === "address_details.area_slug") {
    mapped.searchBy = "areaSlug";
  }
  return mapped;
};

export const mapNewPropertiesResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSinglePropertyToLegacy);
  }

  return mapSinglePropertyToLegacy(newData);
};

export const mapSinglePropertyToLegacy = (property: any) => {
  if (!property) return property;

  const mapped: any = {
    plans: {},
    amenities: [],
  };

  Object.keys(property).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;

    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = property[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else if (key === "allowOnlineBooking" || key === "allowEnquiry") {
      mapped[legacyKey] = property[key] ? 1 : 0;
    } else if (key === "showOnInstafarms") {
      mapped[legacyKey] = property[key] ? 1 : 0;
    } else if (key === "gallery" && property[key] && Array.isArray(property[key])) {
      const gallery = property[key];
      mapped.gallery = gallery.map((g) => ({
        ...g,
        unique_id: g.id,
        gallery_id: g.id,
        waterMarked: true,
      }));

      const covers = gallery.filter((img) => img.cover);
      covers.forEach((cover) => {
        if (cover.cover === 1) mapped.cover_1 = cover;
        if (cover.cover === 2) mapped.cover_2 = cover;
        if (cover.cover === 3) mapped.cover_3 = cover;
        if (cover.cover === 4) mapped.cover_4 = cover;
        if (cover.cover === 5) mapped.cover_5 = cover;
        if (cover.cover === 1) mapped.featured_image = cover;
      });
    } else if (key === "faqs" && property.faqs && Array.isArray(property.faqs)) {
      mapped.faqs = property.faqs.reduce((acc: any, faq: any) => {
        if (!acc[faq.category]) {
          acc[faq.category] = [];
        }
        acc[faq.category].push({
          title: faq.question,
          description: faq.answer,
          weight: faq.weight || 0,
        });
        return acc;
      }, {});
    } else if (key == "amenities" && property.amenities && Array.isArray(property.amenities)) {
      mapped.amenities = property.amenities.map((am: any) => ({
        ...am,
        type: "amenities",
      }));
    } else if (key == "activities" && property.activities && Array.isArray(property.activities)) {
      if (!mapped.amenities) {
        mapped.amenities = [];
      }
      mapped.amenities.push(
        ...property.activities.map((act: any) => ({
          ...act,
          type: "activities",
        }))
      );
    } else if (key === "discountPlan" && property[key] && property[key].discounts && Array.isArray(property[key].discounts)) {
      mapped.plans.discount_plan = {
        id: property[key].id,
        name: property[key].name,
        discounts: property[key].discounts.map((d: any) => ({
          id: d.id,
          nights: d.minDays,
          discount: d.discountPercentage || d.flatDiscount,
        })),
      };
    } else if (key === "shortTermCancellationPlan" && property[key] && property[key].refunds && Array.isArray(property[key].refunds)) {
      mapped.plans = {
        ...mapped.plans,
        shortterm_cancellation_plan: {
          id: property[key].id,
          name: property[key].name,
          type: "shortterm",
          refunds: property[key].refunds.map((r: any) => ({
            id: r.id,
            days: r.days,
            beforeAfter: r.lessThan ? "lessthan" : "morethan",
            refund: r.percentage,
          })),
        },
      };
      mapped.booking_cancellation_policy = property[key].policy || "";
    } else if (key === "longTermCancellationPlan" && property[key] && property[key].refunds && Array.isArray(property[key].refunds)) {
      mapped.plans = {
        ...mapped.plans,
        longterm_cancellation_plan: {
          id: property[key].id,
          name: property[key].name,
          type: "longterm",
          refunds: property[key].refunds.map((r: any) => ({
            id: r.id,
            days: r.days,
            beforeAfter: r.lessThan ? "lessthan" : "morethan",
            refund: r.percentage,
          })),
        },
      };
      mapped.booking_cancellation_policy = property[key].policy || "";
    } else if (key === "homeRulesTruths" && property[key]?.content) {
      if (property[key].content) {
        mapped.home_rules_truths = property[key].content;
      }
    } else {
      mapped[legacyKey] = property[key];
    }
  });

  // Build address_details object from individual property fields
  mapped.address_details = {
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
  };

  // Build price_detail object from individual pricing fields
  mapped.price_detail = {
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
        extra_guest_price_adult: date.adultExtraGuestCharge?.toString() || "0",
        extra_guest_price_child: date.childExtraGuestCharge?.toString() || "0",
        extra_guest_price_infant:
          date.infantExtraGuestCharge?.toString() || "0",
        base_guest_count: date.baseGuestCount?.toString() || "0",
        owner_discount: date.discount?.toString() || "",
      })) || [],
  };
  mapped.property_code_name = property.propertyCodeName || "";
  if (!mapped.show_spaces) mapped.show_spaces = 0;
  if (!mapped.listed_by) mapped.listed_by = "";
  if (!mapped.safety_hygiene) mapped.safety_hygiene = [];
  mapped.terms_and_condition = "";
  const featuredImage =
    mapped.cover_1?.url ||
    mapped.cover_2?.url ||
    mapped.cover_3?.url ||
    mapped.cover_4?.url ||
    mapped.cover_5?.url ||
    mapped.gallery?.[0]?.url;
  if (featuredImage) {
    mapped.featured_image = {
      url: featuredImage,
    };
  }
  try {
    mapped.weight = parseFloat(property.weight) || 0;
  } catch {}
  return mapped;
};

// Middleware to handle legacy properties API compatibility
export const legacyPropertiesMapper = createMiddleware<{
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
      const mappedBody = mapLegacyPropertiesRequestToNew(originalBody);
      c.req.bodyCache.json = mappedBody;
    } catch (error) {}
  }

  await next();

  if (isLegacyRequest) {
    const response = await c.res.clone().json();
    if (response.data) {
      let legacyData = mapNewPropertiesResponseToLegacy(response.data);

      if (c.req.url.includes("search")) {
        let oldData = legacyData;
        legacyData = {
          list: oldData,
        };
      }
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
