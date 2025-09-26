import { createMiddleware } from "hono/factory";

// Legacy to new field mapping
const LEGACY_TO_NEW_FIELD_MAP = {
  request_type: "enquiryType",
  full_name: "firstName",
  contact_number: "phoneNumber",
  email: "email",
  event_type: "eventType",
  checkin: "checkinDate",
  checkout: "checkoutDate",
  guest_counts: "guestCount",
  viewed: "viewed",
  message: "message",
  subject: "subject",
  status: "status",
  city: "city",
  property_name: "propertyName",
  rooms_count: "roomsCount",
  property_details: "propertyDetails",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  enquiryType: "request_type",
  firstName: "full_name",
  phoneNumber: "contact_number",
  email: "email",
  eventType: "event_type",
  checkinDate: "checkin",
  checkoutDate: "checkout",
  guestCount: "guest_counts",
  viewed: "viewed",
  message: "message",
  subject: "subject",
  status: "status",
  city: "city",
  propertyName: "property_name",
  roomsCount: "rooms_count",
  propertyDetails: "property_details",
  id: "id",
  createdAt: "created_at",
  updatedAt: "updated_at",
};

// Map legacy request to new format
export const mapLegacyContactRequestToNew = (legacyData: any) => {
  if (!legacyData) return legacyData;
  const mapped: any = {};
  Object.keys(legacyData).forEach((key) => {
    const newKey =
      LEGACY_TO_NEW_FIELD_MAP[key as keyof typeof LEGACY_TO_NEW_FIELD_MAP] ||
      key;
    mapped[newKey] = legacyData[key] === "" ? null : legacyData[key];
  });

  if (mapped.firstName && typeof mapped.firstName === "string") {
    const [first, ...rest] = mapped.firstName.split(" ");
    mapped.firstName = first;
    if (rest.length) mapped.lastName = rest.join(" ");
  }
  if (mapped.enquiryType) {
    switch (mapped.enquiryType) {
      case "contact_request":
        mapped.enquiryType = "contact_request";
        break;
      case "propertyRequest":
        mapped.enquiryType = "property_enquiry";
        break;
      case "eventRequest":
        mapped.enquiryType = "event_enquiry";
        break;
      default:
        mapped.enquiryType = "contact_request";
        break;
    }
  }
  if (mapped.guestCount) {
    const match = String(mapped.guestCount).match(/(\d+)/);
    if (match && match[1]) {
      mapped.guestCount = match ? parseInt(match[1], 10) : null;
    } else {
      mapped.guestCount = 1;
    }
  } else {
    mapped.guestCount = 1;
  }
  if (!mapped.eventType) mapped.eventType = "general_contact";
  return mapped;
};

// Map new response to legacy format
export const mapNewContactResponseToLegacy = (newData: any) => {
  if (!newData) return newData;
  if (Array.isArray(newData)) {
    return newData.map(mapSingleContactToLegacy);
  }
  return mapSingleContactToLegacy(newData);
};

const mapSingleContactToLegacy = (contact: any) => {
  if (!contact) return contact;
  const mapped: any = {};
  Object.keys(contact).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;
    if (key === "createdAt" || key === "updatedAt") {
      const dateValue = contact[key];
      if (dateValue) {
        mapped[legacyKey] = dateValue.split(".")[0].replace("T", " ");
      }
    } else if (key === "firstName" && contact.lastName) {
      mapped[legacyKey] = `${contact.firstName} ${contact.lastName}`;
    } else {
      mapped[legacyKey] = contact[key];
    }
  });
  return mapped;
};

export const legacyContactReqMapper = createMiddleware<{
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
      const mappedBody = mapLegacyContactRequestToNew(originalBody);
      c.req.bodyCache.json = mappedBody;
    } catch {}
  }

  await next();

  if (isLegacyRequest) {
    const response = await c.res.clone().json();
    if (response.data) {
      const legacyData = mapNewContactResponseToLegacy(response.data);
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
