import { createMiddleware } from "hono/factory";

// Field mapping configurations
const LEGACY_TO_NEW_FIELD_MAP = {
  first_name: "firstName",
  last_name: "lastName",
  phone: "phoneNumber",
  whatsapp_number: "whatsappNumber",
  alternate_contact: "alternateContact",
  address_details: "addressDetails",
  // Fields that remain the same
  email: "email",
  gender: "gender",
  pageNumber: "pageNumber",
  perPage: "perPage",
  searchKey: "searchKey",
  searchBy: "searchBy",
  orderBy: "orderBy",
  sortorder: "sortorder",
};

const NEW_TO_LEGACY_FIELD_MAP = {
  firstName: "first_name",
  lastName: "last_name",
  phoneNumber: "phone",
  whatsappNumber: "whatsapp_number",
  alternateContact: "alternate_contact",
  addressDetails: "address_details",
  createdAt: "created_at",
  createdBy: "created_by",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  loginAt: "login_at",
  logOutAt: "logOut_at",
  firebaseToken: "FirebaseToken",
  authUser: "authUser",
  // Fields that remain the same
  id: "id",
  email: "email",
  gender: "gender",
};

// Map legacy request to new format
export const mapLegacyRequestToNew = (legacyData: any) => {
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
export const mapNewResponseToLegacy = (newData: any) => {
  if (!newData) return newData;

  if (Array.isArray(newData)) {
    return newData.map(mapSingleAdminToLegacy);
  }

  return mapSingleAdminToLegacy(newData);
};

const mapSingleAdminToLegacy = (admin: any) => {
  if (!admin) return admin;

  const mapped: any = {};

  Object.keys(admin).forEach((key) => {
    const legacyKey =
      NEW_TO_LEGACY_FIELD_MAP[key as keyof typeof NEW_TO_LEGACY_FIELD_MAP] ||
      key;
    mapped[legacyKey] = admin[key];
  });

  // Ensure address_details is an object
  if (!mapped.address_details) {
    mapped.address_details = {};
  }

  return mapped;
};

// Map pagination response to legacy format
export const mapPaginationResponseToLegacy = (response: any) => {
  if (!response || !response.data) return response;

  return [
    mapNewResponseToLegacy(response.data.data || response.data),
    {
      pageNumber: response.data.currentPage || 1,
      totalPages: response.data.totalPages || 0,
      LastDocument: response.data.hasNext === false,
      moveTo: false,
      perPage: response.data.perPage || 5,
      orderBy: response.data.orderBy || "",
      searchBy: response.data.searchBy || "",
      searchKey: response.data.searchKey || "",
      fetchAgain: true,
    },
  ];
};

// Middleware to handle legacy API compatibility
export const legacyAdminMapper = createMiddleware<{
  Variables: {
    isLegacyRequest: boolean;
  };
}>(async (c, next) => {
  const isLegacyRequest = c.req.header("X-Legacy-API") === "true";
  c.set("isLegacyRequest", isLegacyRequest);

  if (!isLegacyRequest) {
    return await next();
  }

  // Map request body for legacy format
  if (c.req.method === "POST" || c.req.method === "PATCH") {
    try {
      const originalBody = await c.req.json();
      const mappedBody = mapLegacyRequestToNew(originalBody);

      // Create new request with mapped data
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

  // Only transform response if it's a legacy request
  if (isLegacyRequest) {
    const response = await c.res.clone().json();

    if (c.req.url.includes("/paginate")) {
      const legacyResponse = mapPaginationResponseToLegacy(response);
      return c.json(legacyResponse);
    } else {
      const legacyData = mapNewResponseToLegacy(response.data);
      return c.json({
        ...response,
        data: legacyData,
      });
    }
  }
});
