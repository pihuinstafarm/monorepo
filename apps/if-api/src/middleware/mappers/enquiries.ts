import { createMiddleware } from "hono/factory";

// Legacy to new field mapping for enquiries
const LEGACY_TO_NEW_FIELD_MAP = {
  enquiry_id: "id",
  property_id: "propertyId",
  enquiry_type: "enquiryType",
  message: "message",
  status: "status",
  created_at: "createdAt",
  updated_at: "updatedAt",
  // User fields
  user_name: "firstName",
  user_email: "email",
  user_phone: "phoneNumber",
  // Property fields
  property_name: "propertyName",
  property_slug: "propertySlug",
  // Booking specific fields
  booking_days: "bookingDays",
  booking_amount: "bookingAmount",
  checkin_date: "checkinDate",
  checkout_date: "checkoutDate",
  adult_count: "adultCount",
  children_count: "childrenCount",
  infant_count: "infantCount",
  guest_count: "guestCount",
  extra_name: "extraName",
  extra_price: "extraPrice",
  extra_count: "extraCount",
  owner_discount: "ownerDiscount",
  owner_discount_per: "ownerDiscountPer",
  instafarms_discount: "instafarmsDiscount",
  instafarms_discount_per: "instafarmsDiscountPer",
  nights_discounts_fee: "nightsDiscountsFee",
  nights_discounts_fee_per: "nightsDiscountsFeePer",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  id: "enquiry_id",
  propertyId: "property_id",
  enquiryType: "enquiry_type",
  message: "message",
  status: "status",
  createdAt: "created_at",
  updatedAt: "updated_at",
  // User fields
  firstName: "user_name",
  lastName: "user_last_name",
  email: "user_email",
  phoneNumber: "user_phone",
  // Property fields
  propertyName: "property_name",
  propertySlug: "property_slug",
  // Booking specific fields
  bookingDays: "booking_days",
  bookingAmount: "booking_amount",
  checkinDate: "checkin_date",
  checkoutDate: "checkout_date",
  adultCount: "adult_count",
  childrenCount: "children_count",
  infantCount: "infant_count",
  guestCount: "guest_count",
  extraName: "extra_name",
  extraPrice: "extra_price",
  extraCount: "extra_count",
  ownerDiscount: "owner_discount",
  ownerDiscountPer: "owner_discount_per",
  instafarmsDiscount: "instafarms_discount",
  instafarmsDiscountPer: "instafarms_discount_per",
  nightsDiscountsFee: "nights_discounts_fee",
  nightsDiscountsFeePer: "nights_discounts_fee_per",
};

// Map legacy request to new format
export const mapLegacyEnquiryRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;
  const mapped: any = {};
  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  // Handle name splitting
  if (mapped.firstName && typeof mapped.firstName === "string") {
    const [first, ...rest] = mapped.firstName.split(" ");
    mapped.firstName = first;
    if (rest.length) mapped.lastName = rest.join(" ");
  }

  // Handle enquiry type mapping
  if (mapped.enquiryType) {
    switch (mapped.enquiryType) {
      case "booking_enquiry":
        mapped.enquiryType = "booking_enquiry";
        break;
      case "property_enquiry":
        mapped.enquiryType = "property_enquiry";
        break;
      case "contact_request":
        mapped.enquiryType = "contact_request";
        break;
      default:
        mapped.enquiryType = "booking_enquiry";
        break;
    }
  }

  // Handle guest count parsing
  if (mapped.guestCount) {
    const match = String(mapped.guestCount).match(/(\d+)/);
    if (match && match[1]) {
      mapped.guestCount = parseInt(match[1], 10);
    } else {
      mapped.guestCount = 1;
    }
  } else {
    mapped.guestCount = 1;
  }

  return mapped;
};

// Map new response to legacy format
export const mapNewEnquiryResponseToLegacy = (newData: any) => {
  if (!newData) return newData;
  if (Array.isArray(newData)) {
    return newData.map(mapSingleEnquiryToLegacy);
  }
  return mapSingleEnquiryToLegacy(newData);
};

const mapSingleEnquiryToLegacy = (enquiry: any) => {
  if (!enquiry) return enquiry;
  const mapped: any = {};
  Object.keys(enquiry).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;
    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = enquiry[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else if (key === "firstName" && enquiry.lastName) {
      mapped[legacyKey] = `${enquiry.firstName} ${enquiry.lastName}`;
    } else {
      mapped[legacyKey] = enquiry[key];
    }
  });

  // Add legacy-specific fields
  mapped.user = {
    name: enquiry.firstName + " " + (enquiry.lastName || ""),
    email: enquiry.email,
    phone: enquiry.phoneNumber,
    id: enquiry.userId || enquiry.id,
  };

  // Add property object if propertyId exists
  if (enquiry.propertyId) {
    mapped.property = {
      id: enquiry.propertyId,
      name: enquiry.propertyName,
      slug: enquiry.propertySlug,
      // Add other property fields as needed
      manager: null,
      caretaker: null,
      owner: null,
    };
  }

  return mapped;
};

export const legacyEnquiryMapper = createMiddleware<{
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
      const mappedBody = mapLegacyEnquiryRequestToNew(originalBody);
      c.req.bodyCache.json = mappedBody;
    } catch {}
  }

  await next();

  if (isLegacyRequest) {
    const response = await c.res.clone().json();
    if (response.data) {
      const legacyData = mapNewEnquiryResponseToLegacy(response.data);
      const headers = new Headers();
      c.res.headers.forEach((value, key) => {
        headers.set(key, value);
      });
      headers.set("Content-Type", "application/json");
      c.res = undefined;
      c.res = new Response(JSON.stringify(legacyData), {
        status: 200,
        headers: headers,
      });
    }
  }
});
