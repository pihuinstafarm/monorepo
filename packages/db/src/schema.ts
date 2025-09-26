import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  integer,
  boolean,
  primaryKey,
  date,
  json,
  timestamp,
  time,
  decimal,
  jsonb,
  check,
  unique,
  index,
  ExtraConfigColumn,
  real,
  pgView,
} from "drizzle-orm/pg-core";
import { sql, eq } from "drizzle-orm";

import type { ColumnBaseConfig, ColumnDataType } from "drizzle-orm";
import type {
  ActivityData,
  AmenityData,
  BankDetail,
} from "./types.ts";

import {
  bookingTypeOptions,
  cancellationTypeOptions,
  genderOptions,
  paymentModeOptions,
  paymentTypeOptions,
  refundStatusOptions,
  roleOptions,
  transactionTypeOptions,
  webhookStatusOptions,
} from "./types.ts";

export const rolesEnum = pgEnum("role", roleOptions);
export const webhookStatusEnum = pgEnum("webhookstatus", webhookStatusOptions);
export const genderEnum = pgEnum("gender", genderOptions);
export const refundStatusEnum = pgEnum("refundStatusEnum", refundStatusOptions);
export const cancellationTypeEnum = pgEnum(
  "cancellationTypeEnum",
  cancellationTypeOptions
);
export const bookingTypeEnum = pgEnum("bookingType", bookingTypeOptions);
export const transactionTypeEnum = pgEnum(
  "transactionTypeEnum",
  transactionTypeOptions
);
export const paymentTypeEnum = pgEnum("paymentTypeEnum", paymentTypeOptions);
export const paymentModeEnum = pgEnum("paymentModeEnum", paymentModeOptions);

// New enums for listing system
export const gatheringTypeEnum = pgEnum("gatheringType", [
  "Friends",
  "Wedding",
  "Corporate",
  "Family"
]);

export const eventTypeEnum = pgEnum("eventType", [
  "VIEW_PROPERTY",
  "LIKE",
  "SHARE",
  "CONTACT_CLICK"
]);

export const whatsappStatusEnum = pgEnum("whatsappStatus", [
  "PENDING",
  "SENT",
  "DELIVERED",
  "FAILED"
]);

export const dataSource = {
  instafarmsReference: text("instafarmsReference"),
};

export const timestamps = {
  createdAt: timestamp("createdAt", {
    withTimezone: true,
    mode: "string",
  })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updatedAt", {
    withTimezone: true,
    mode: "string",
  })
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => sql`CURRENT_TIMESTAMP`),
};

// updatedBy property will be updated by the query or will reset to null
// no foreign key because of TypeScript error

// For tables only admins can update
export const adminUpdateReference = {
  adminCreatedBy: uuid("adminCreatedBy").notNull(),
  adminUpdatedBy: uuid("adminUpdatedBy")
    .$onUpdateFn(() => sql`null`)
    .notNull(),
};

// For tables both admins and users can update
export const adminOrUserUpdateReference = {
  createdBy: uuid("createdBy"),
  updatedBy: uuid("updatedBy").$onUpdateFn(() => sql`null`),
  adminCreatedBy: uuid("adminCreatedBy"),
  adminUpdatedBy: uuid("adminUpdatedBy").$onUpdateFn(() => sql`null`),
};

// constraints to make sure createdBy and updatedBy are properly set
type UpdateRefColType = ExtraConfigColumn<
  ColumnBaseConfig<ColumnDataType, string>
>;

const setUserOrAdminUpdatedByConstraint = (table: {
  createdBy: UpdateRefColType;
  updatedBy: UpdateRefColType;
  adminCreatedBy: UpdateRefColType;
  adminUpdatedBy: UpdateRefColType;
}) =>
  check(
    "updateref_constraint",
    sql`(${table.adminCreatedBy} IS NOT NULL OR ${table.createdBy} IS NOT NULL) AND (${table.adminUpdatedBy} IS NOT NULL OR ${table.updatedBy} IS NOT NULL)`
  );

export const propertyTypes = pgTable("propertyTypes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  ...timestamps,
  ...adminUpdateReference,
});

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  icon: text("icon").notNull(),
  weight: integer("weight"),
  isPaid: boolean("isPaid").notNull().default(false),
  isUSP: boolean("isUSP").notNull().default(false),
  ...timestamps,
  ...adminUpdateReference,
});

export const activitiesOnProperties = pgTable(
  "activitiesOnProperties",
  {
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    activityId: uuid("activityId")
      .notNull()
      .references(() => activities.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.activityId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const amenities = pgTable("amenities", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  icon: text("icon").notNull(),
  weight: integer("weight"),
  isPaid: boolean("isPaid").notNull().default(false),
  isUSP: boolean("isUSP").notNull().default(false),
  ...timestamps,
  ...adminUpdateReference,
});

export const amenitiesOnProperties = pgTable(
  "amenitiesOnProperties",
  {
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    amenityId: uuid("amenityId")
      .notNull()
      .references(() => amenities.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.amenityId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const safetyHygiene = pgTable("safetyHygiene", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  icon: text("icon"),
  ...timestamps,
  ...adminUpdateReference,
});

export const safetyHygieneOnProperties = pgTable(
  "safetyHygieneOnProperties",
  {
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    safetyHygieneId: uuid("safetyHygieneId")
      .notNull()
      .references(() => safetyHygiene.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.safetyHygieneId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const users = pgTable(
  "users",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    firstName: text("firstName"),
    lastName: text("lastName"),
    mobileNumber: varchar("mobileNumber", { length: 256 })
      .unique("unique_mobileNumber")
      .notNull(),
    whatsappNumber: varchar("whatsappNumber", { length: 256 }),
    email: varchar("email", { length: 256 }).unique("unique_email"),

    // new fields
    gender: genderEnum("gender"),
    alternateContact: text("alternateContact"),
    bankAccounts: json("bankAccounts")
      .$type<BankDetail[]>()
      .notNull()
      .default([]),
    addressDetails: json("addressDetails").default({}),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    index("users_mobile_number_idx").on(table.mobileNumber),
    index("users_email_idx").on(table.email),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const ownersOnProperties = pgTable(
  "ownersOnProperties",
  {
    ownerId: uuid("ownerId")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.ownerId, table.propertyId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const managersOnProperties = pgTable(
  "managersOnProperties",
  {
    managerId: uuid("managerId")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.managerId, table.propertyId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const caretakersOnProperties = pgTable(
  "caretakersOnProperties",
  {
    caretakerId: uuid("caretakerId")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.caretakerId, table.propertyId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const properties = pgTable(
  "properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Property Detail
    propertyName: text("propertyName").notNull(),
    heading: text("heading").notNull(),
    propertyCode: text("propertyCode").notNull(),
    propertyCodeName: text("propertyCodeName"),
    description: text("description").default(""),
    // Discuss: Only 1 property on Instafarms uses this field
    // listedBy: text("listedBy").notNull(),

    allowCallBooking: boolean("allowCallBooking").notNull().default(false),
    allowEnquiry: boolean("allowEnquiry").notNull().default(false),
    allowOnlineBooking: boolean("allowOnlineBooking").notNull().default(false),

    commissionPercentage: integer("commissionPercentage").notNull().default(0),
    securityDeposit: integer("securityDeposit").notNull().default(0),

    // Day wise price and charges
    weekdayPrice: integer("weekdayPrice"),
    weekdayAdultExtraGuestCharge: integer("weekdayAdultExtraGuestCharge"),
    weekdayChildExtraGuestCharge: integer("weekdayChildExtraGuestCharge"),
    weekdayInfantExtraGuestCharge: integer("weekdayInfantExtraGuestCharge"),
    weekdayBaseGuestCount: integer("weekdayBaseGuestCount"),
    weekdayDiscount: integer("weekdayDiscount"),

    weekendPrice: integer("weekendPrice"),
    weekendAdultExtraGuestCharge: integer("weekendAdultExtraGuestCharge"),
    weekendChildExtraGuestCharge: integer("weekendChildExtraGuestCharge"),
    weekendInfantExtraGuestCharge: integer("weekendInfantExtraGuestCharge"),
    weekendBaseGuestCount: integer("weekendBaseGuestCount"),
    weekendDiscount: integer("weekendDiscount"),

    weekendSaturdayPrice: integer("weekendSaturdayPrice"),
    weekendSaturdayAdultExtraGuestCharge: integer(
      "weekendSaturdaySaturdayAdultExtraGuestCharge"
    ),
    weekendSaturdayChildExtraGuestCharge: integer(
      "weekendSaturdayChildExtraGuestCharge"
    ),
    weekendSaturdayInfantExtraGuestCharge: integer(
      "weekendSaturdayInfantExtraGuestCharge"
    ),
    weekendSaturdayBaseGuestCount: integer("weekendSaturdayBaseGuestCount"),
    weekendSaturdayDiscount: integer("weekendSaturdayDiscount"),

    mondayPrice: integer("mondayPrice"),
    mondayAdultExtraGuestCharge: integer("mondayAdultExtraGuestCharge"),
    mondayChildExtraGuestCharge: integer("mondayChildExtraGuestCharge"),
    mondayInfantExtraGuestCharge: integer("mondayInfantExtraGuestCharge"),
    mondayBaseGuestCount: integer("mondayBaseGuestCount"),
    mondayDiscount: integer("mondayDiscount"),

    tuesdayPrice: integer("tuesdayPrice"),
    tuesdayAdultExtraGuestCharge: integer("tuesdayAdultExtraGuestCharge"),
    tuesdayChildExtraGuestCharge: integer("tuesdayChildExtraGuestCharge"),
    tuesdayInfantExtraGuestCharge: integer("tuesdayInfantExtraGuestCharge"),
    tuesdayBaseGuestCount: integer("tuesdayBaseGuestCount"),
    tuesdayDiscount: integer("tuesdayDiscount"),

    wednesdayPrice: integer("wednesdayPrice"),
    wednesdayAdultExtraGuestCharge: integer("wednesdayAdultExtraGuestCharge"),
    wednesdayChildExtraGuestCharge: integer("wednesdayChildExtraGuestCharge"),
    wednesdayInfantExtraGuestCharge: integer("wednesdayInfantExtraGuestCharge"),
    wednesdayBaseGuestCount: integer("wednesdayBaseGuestCount"),
    wednesdayDiscount: integer("wednesdayDiscount"),

    thursdayPrice: integer("thursdayPrice"),
    thursdayAdultExtraGuestCharge: integer("thursdayAdultExtraGuestCharge"),
    thursdayChildExtraGuestCharge: integer("thursdayChildExtraGuestCharge"),
    thursdayInfantExtraGuestCharge: integer("thursdayInfantExtraGuestCharge"),
    thursdayBaseGuestCount: integer("thursdayBaseGuestCount"),
    thursdayDiscount: integer("thursdayDiscount"),

    fridayPrice: integer("fridayPrice"),
    fridayAdultExtraGuestCharge: integer("fridayAdultExtraGuestCharge"),
    fridayChildExtraGuestCharge: integer("fridayChildExtraGuestCharge"),
    fridayInfantExtraGuestCharge: integer("fridayInfantExtraGuestCharge"),
    fridayBaseGuestCount: integer("fridayBaseGuestCount"),
    fridayDiscount: integer("fridayDiscount"),

    saturdayPrice: integer("saturdayPrice"),
    saturdayAdultExtraGuestCharge: integer("saturdayAdultExtraGuestCharge"),
    saturdayChildExtraGuestCharge: integer("saturdayChildExtraGuestCharge"),
    saturdayInfantExtraGuestCharge: integer("saturdayInfantExtraGuestCharge"),
    saturdayBaseGuestCount: integer("saturdayBaseGuestCount"),
    saturdayDiscount: integer("saturdayDiscount"),

    sundayPrice: integer("sundayPrice"),
    sundayAdultExtraGuestCharge: integer("sundayAdultExtraGuestCharge"),
    sundayChildExtraGuestCharge: integer("sundayChildExtraGuestCharge"),
    sundayInfantExtraGuestCharge: integer("sundayInfantExtraGuestCharge"),
    sundayBaseGuestCount: integer("sundayBaseGuestCount"),
    sundayDiscount: integer("sundayDiscount"),

    daywisePrice: boolean("daywisePrice"),
    isDisabled: boolean("isDisabled"),

    bedroomCount: integer("bedroomCount"),
    bathroomCount: integer("bathroomCount"),
    doubleBedCount: integer("doubleBedCount"),
    singleBedCount: integer("singleBedCount"),
    mattressCount: integer("mattressCount"),
    baseGuestCount: integer("baseGuestCount"),
    maxGuestCount: integer("maxGuestCount"),

    // Discuss: Typing for bookingType: restrict online bookings
    bookingType: text("bookingType"),
    defaultGstPercentage: integer("defaultGstPercentage"),
    checkinTime: time("checkinTime"),
    checkoutTime: time("checkoutTime"),

    latitude: text("latitude"),
    longitude: text("longitude"),
    mapLink: text("mapLink"),

    address: text("address"),
    areaId: uuid("areaId").references(() => areas.id, {
      onDelete: "restrict",
    }),
    cityId: uuid("cityId").references(() => cities.id, {
      onDelete: "restrict",
    }),
    stateId: uuid("stateId").references(() => states.id, {
      onDelete: "restrict",
    }),
    pincode: text("pincode"),
    propertyTypeId: uuid("propertyTypeId").references(() => propertyTypes.id),

    // new fields
    // Discuss: Use of slug? eg: alh-hkl2025-4br-pool-property
    slug: text("slug").unique(),

    // Discuss: status equivalent to isDeleted
    showOnInstafarms: boolean("status").notNull().default(true),
    showOnListing: boolean("showOnListing").notNull().default(true),

    weight: decimal("weight", { precision: 5, scale: 2 })
      .notNull()
      .default("0"),
    jarvisSyncPropertyId: text("jarvisSyncPropertyId"),

    faqs: jsonb("faqs")
      .$type<
        {
          question: string;
          weight: number;
          category: string;
          answer: string;
        }[]
      >()
      .default(sql`'[]'::jsonb`),
    meta: jsonb("meta").default(sql`'{}'::jsonb`), // <-- Add meta jsonb column
    homeRulesTruths: jsonb("homeRulesTruths"),
    sections: jsonb("sections").$type<
      {
        title: string;
        sectionType: string;
        content: string;
      }[]
    >(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("weekday_price_positive", sql`"weekdayPrice" >= 0`),
    check("weekend_price_positive", sql`"weekendPrice" >= 0`),
    check("bedroom_count_positive", sql`"bedroomCount" >= 0`),
    check("bathroom_count_positive", sql`"bathroomCount" >= 0`),
    check("base_guest_count_positive", sql`"baseGuestCount" >= 0`),
    check("max_guest_count_positive", sql`"maxGuestCount" >= 0`),
    check(
      "max_guest_greater_than_base",
      sql`"maxGuestCount" >= "baseGuestCount"`
    ),
    check(
      "gst_percentage_valid",
      sql`"defaultGstPercentage" >= 0 AND "defaultGstPercentage" <= 100`
    ),
    index("properties_property_code_idx").on(table.propertyCode),
    index("properties_slug_idx").on(table.slug),
    index("properties_area_id_idx").on(table.areaId),
    index("properties_city_id_idx").on(table.cityId),
    index("properties_state_id_idx").on(table.stateId),
    index("properties_showOnInstafarms_idx").on(table.showOnInstafarms),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const states = pgTable("states", {
  id: uuid("id").primaryKey().defaultRandom(),
  state: text("state").unique().notNull(),
  slug: text("slug").unique(),

  weight: decimal("weight", { precision: 5, scale: 2 }).notNull().default("0"),
  featured: boolean("featured").notNull().default(false),
  ...timestamps,
  ...adminUpdateReference,
});

export const specialDates = pgTable(
  "specialDates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    date: date({ mode: "string" }).notNull(),
    price: integer("price"),
    adultExtraGuestCharge: integer("adultExtraGuestCharge"),
    childExtraGuestCharge: integer("childExtraGuestCharge"),
    infantExtraGuestCharge: integer("infantExtraGuestCharge"),
    baseGuestCount: integer("baseGuestCount"),
    discount: integer("discount"),

    // fields added
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("special_date_price_positive", sql`"price" >= 0`),
    check("special_date_base_guest_positive", sql`"baseGuestCount" >= 0`),
    check(
      "special_date_discount_valid",
      sql`"discount" >= 0 AND "discount" <= 100`
    ),
    unique("property_date_unique").on(table.propertyId, table.date),
    index("special_dates_property_id_idx").on(table.propertyId),
    index("special_dates_date_idx").on(table.date),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const cities = pgTable("cities", {
  id: uuid("id").primaryKey().defaultRandom(),
  city: text("city").notNull(),
  slug: text("slug").unique(),

  weight: decimal("weight", { precision: 5, scale: 2 }).notNull().default("0"),
  featured: boolean("featured").notNull().default(false),

  stateId: uuid("stateId")
    .notNull()
    .references(() => states.id, {
      onDelete: "restrict",
    }),
  ...timestamps,
  ...adminUpdateReference,
});

export const areas = pgTable("areas", {
  id: uuid("id").primaryKey().defaultRandom(),
  area: text("area").notNull(),

  weight: decimal("weight", { precision: 5, scale: 2 }).notNull().default("0"),
  featured: boolean("featured").notNull().default(false),
  slug: text("slug").unique(),
  cityId: uuid("cityId").references(() => cities.id, {
    onDelete: "restrict",
  }),
  areaInfo: jsonb("areaInfo")
    .$type<{
      title: string;
      description?: string;
      howToReach?: {
        title: string;
        description: string;
        nearByPlaces: string[];
      };
      mapSearchKey?: string;
      nearByAttractions?: string[];
    }>()
    .default(sql`'{}'::jsonb`),
  faqs: jsonb("faqs")
    .$type<
      {
        question: string;
        answer: string;
        isActive: boolean;
        weight: number;
      }[]
    >()
    .default(sql`'[]'::jsonb`),
  meta: jsonb("meta")
    .default(sql`'{}'::jsonb`)
    .$type<{
      metaTitle?: string;
      metaDescription?: string;
      metaUrl?: string;
      metaImage?: string;
    }>(),

  ...timestamps,
  ...adminUpdateReference,
});

export const admins = pgTable("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  firstName: varchar("firstName").notNull(),
  lastName: varchar("lastName"),
  email: varchar("email").unique().notNull(),
  phoneNumber: varchar("phoneNumber").unique().notNull(),

  gender: genderEnum("gender"),
  whatsappNumber: varchar("whatsappNumber"),
  alternateContact: varchar("alternateContact"),
  addressDetails: json("addressDetails").default({}),

  loginAt: timestamp("loginAt", { withTimezone: true, mode: "string" }),
  logoutAt: timestamp("logoutAt", { withTimezone: true, mode: "string" }),

  ...timestamps,
  ...adminUpdateReference,
});

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: varchar("firstName").notNull(),
    lastName: varchar("lastName"),
    email: text("email"),
    dob: date({ mode: "string" }),
    mobileNumber: varchar("mobileNumber", { length: 20 }).notNull(),
    gender: genderEnum("gender").notNull(),
    favorites: json("favorites").$type<any[]>().default([]),

    ...timestamps,
  },
  (table) => [
    index("customers_mobile_number_idx").on(table.mobileNumber),
    index("customers_email_idx").on(table.email),
  ]
);

export const cancellations = pgTable(
  "cancellations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("bookingId")
      .notNull()
      .references(() => bookings.id, {
        onDelete: "cascade",
      }),
    refundAmount: real("refundAmount").notNull(),
    refundStatus: refundStatusEnum("refundStatus").notNull(),
    //? is this the shortterm/longterm thing?
    cancellationType: cancellationTypeEnum("cancellationType").notNull(),
    referencePersonId: uuid("referencePersonId")
      // .notNull()
      .references(() => users.id),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [setUserOrAdminUpdatedByConstraint(table)]
);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("propertyId")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    customerId: uuid("customerId")
      .notNull()
      .references(() => customers.id, {
        onDelete: "cascade",
      }),
    bookingType: bookingTypeEnum("bookingType").notNull(),
    bookingSource: text("bookingSource"),
    adultCount: integer("adultCount").notNull(),
    childrenCount: integer("childrenCount").notNull(),
    infantCount: integer("infantCount").notNull(),
    checkinDate: date({ mode: "string" }).notNull(),
    checkoutDate: date({ mode: "string" }).notNull(),
    bookingRemarks: text("bookingRemarks"),
    specialRequests: text("specialRequests"),

    // commercial data
    rentalCharge: real("rentalCharge").notNull(),
    extraGuestCharge: real("extraGuestCharge").notNull(),
    ownerDiscount: real("ownerDiscount").notNull(),
    multipleNightsDiscount: real("multipleNightsDiscount").notNull(),
    couponDiscount: real("couponDiscount").notNull(),
    totalDiscount: real("totalDiscount").notNull(),
    gstAmount: real("gstAmount").notNull(),
    gstPercentage: real("gstPercentage").notNull(),
    otaCommission: real("otaCommission").notNull(),
    paymentGatewayCharge: real("paymentGatewayCharge").notNull(),
    netOwnerRevenue: real("netOwnerRevenue").notNull(),

    // New fields
    // Discuss: why store no of booked days separately
    // bookingDays: integer("bookingDays").notNull(),

    // Discuss: status = pending, created, cancelled why needed
    // status: text("status").default("pending"),

    // Discuss: why payment status needed
    isPaid: boolean("isPaid").notNull(),
    status: text("status").default("pending").notNull(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("adult_count_positive", sql`"adultCount" > 0`),
    check("children_count_positive", sql`"childrenCount" >= 0`),
    check("infant_count_positive", sql`"infantCount" >= 0`),
    check("checkout_after_checkin", sql`"checkoutDate" > "checkinDate"`),
    check("rental_charge_positive", sql`"rentalCharge" >= 0`),
    check(
      "booking_gst_percentage_valid",
      sql`"gstPercentage" >= 0 AND "gstPercentage" <= 100`
    ),

    index("bookings_property_id_idx").on(table.propertyId),
    index("bookings_customer_id_idx").on(table.customerId),
    index("bookings_checkin_date_idx").on(table.checkinDate),
    index("bookings_status_idx").on(table.isPaid),
    // index("bookings_payment_status_idx").on(table.paymentStatus),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("bookingId")
      .notNull()
      .references(() => bookings.id, {
        onDelete: "cascade",
      }),
    transactionType: transactionTypeEnum("transactionType").notNull(),
    amount: real("amount").notNull(),
    paymentDate: timestamp("paymentDate", { mode: "string" }).notNull(),
    referencePersonId: uuid("referencePersonId").references(() => customers.id),
    paymentType: paymentTypeEnum("paymentType").notNull(),
    paymentMode: paymentModeEnum("paymentMode").notNull(),

    // Bank Details
    bankAccountNumber: text(),
    bankName: text(),
    bankAccountHolderName: text(),
    bankIfsc: text(),
    bankNickname: text(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("payment_amount_positive", sql`${table.amount} > 0`),
    index("payments_booking_id_idx").on(table.bookingId),
    index("payments_payment_date_idx").on(table.paymentDate),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const ezeeWebhookData = pgTable("ezWebhookData", {
  id: uuid().primaryKey().defaultRandom(),
  reqBody: json(),
  status: text().default("PENDING").notNull(),
  createdAt: timestamp({ mode: "string", withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const discountPlans = pgTable(
  "discountPlans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").unique().notNull(),
    isActive: boolean("isActive").default(true).notNull(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    index("discount_plans_name_idx").on(table.name),
    index("discount_plans_is_active_idx").on(table.isActive),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const discountPlansValues = pgTable(
  "discountPlansValues",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    discountPlanId: uuid("discountPlanId")
      .references(() => discountPlans.id, {
        onDelete: "cascade",
      })
      .notNull(),
    minDays: integer("minDays").notNull(),
    discountPercentage: decimal("discountPercentage", {
      precision: 5,
      scale: 2,
    }),
    flatDiscount: integer("flatDiscount"),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    index("discount_plans_values_discount_plan_id_idx").on(
      table.discountPlanId
    ),
    index("discount_plans_values_min_days_idx").on(table.minDays),
  ]
);

export const coupons = pgTable(
  "coupons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    code: text("code").unique().notNull(),
    discountPercentage: decimal("discountPercentage", {
      precision: 5,
      scale: 2,
    }),
    flatDiscount: integer("flatDiscount"),
    minBookingAmount: integer("minBookingAmount").notNull(),
    maxDiscountAmount: integer("maxDiscountAmount").notNull(),
    applicableDays: jsonb("applicableDays").$type<string[]>(),
    isActive: boolean("isActive").default(true),
    maxUses: integer("maxUses").default(0).notNull(),
    usedCount: integer("usedCount").default(0).notNull(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check(
      "coupon_discount_percentage_valid",
      sql`"discountPercentage" IS NULL OR ("discountPercentage" > 0 AND "discountPercentage" <= 100)`
    ),
    check("min_booking_amount_positive", sql`"minBookingAmount" >= 0`),
    check("max_discount_amount_positive", sql`"maxDiscountAmount" >= 0`),
    check(
      "flat_or_percentage",
      sql`("flatDiscount" IS NOT NULL AND "discountPercentage" IS NULL) OR ("flatDiscount" IS NULL AND "discountPercentage" IS NOT NULL)`
    ),
    index("coupons_code_idx").on(table.code),
    index("coupons_is_active_idx").on(table.isActive),
    // setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const propertyCoupons = pgTable(
  "propertyCoupons",
  {
    propertyId: uuid("propertyId")
      .references(() => properties.id)
      .notNull(),
    couponId: uuid("couponId")
      .references(() => coupons.id)
      .notNull(),
    allowed: boolean("allowed").notNull().default(true),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.couponId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const propertyDiscountPlans = pgTable(
  "propertyDiscountPlans",
  {
    propertyId: uuid("propertyId")
      .references(() => properties.id, {
        onDelete: "cascade",
      })
      .notNull(),
    discountPlanId: uuid("discountPlanId")
      .references(() => discountPlans.id, {
        onDelete: "restrict",
      })
      .notNull(),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.discountPlanId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const cancellationPlans = pgTable("cancellationPlans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  isActive: boolean("isActive").default(true),

  ...timestamps,
  ...adminUpdateReference,
});

export const cancellationPercentages = pgTable("cancellationPercentages", {
  id: uuid("id").primaryKey().defaultRandom(),
  cancellationPlanId: uuid("cancellationPlanId")
    .references(() => cancellationPlans.id)
    .notNull(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(),
  days: integer("days").notNull(),
  lessThan: boolean("lessThan").default(true),
  ...timestamps,
  ...adminUpdateReference,
});

export const cancellationPlanTypes = pgEnum("cancellationPlanType", [
  "longterm",
  "shortterm",
]);

export const propertyCancellationPlans = pgTable(
  "propertyCancellationPlans",
  {
    propertyId: uuid("propertyId")
      .references(() => properties.id, {
        onDelete: "cascade",
      })
      .notNull(),
    cancellationPlanId: uuid("cancellationPlanId")
      .references(() => cancellationPlans.id, {
        onDelete: "restrict",
      })
      .notNull(),
    type: cancellationPlanTypes("type"),
    policy: text("policy").default(""),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.cancellationPlanId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const blockedDates = pgTable(
  "blockedDates",
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id),
    blockedDate: date({ mode: "string" }).notNull(),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    unique("property_date_blocked").on(table.propertyId, table.blockedDate),
    index("blocked_dates_property_id_idx").on(table.propertyId),
    index("blocked_dates_blocked_date_idx").on(table.blockedDate),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("propertyId")
      .references(() => properties.id, {
        onDelete: "cascade",
      })
      .notNull(),
    bookingId: uuid("bookingId")
      .references(() => bookings.id, {
        onDelete: "cascade",
      })
      .unique()
      .notNull(),
    customerId: uuid("customerId")
      .references(() => customers.id, {
        onDelete: "cascade",
      })
      .notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    isVerified: boolean("isVerified").default(false).notNull(),

    stayDuration: integer("stayDuration"),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("review_rating_valid", sql`"rating" >= 1 AND "rating" <= 5`),
    check("stay_duration_positive", sql`"stayDuration" > 0`),

    index("reviews_property_id_idx").on(table.propertyId),
    index("reviews_customer_id_idx").on(table.customerId),
    index("reviews_rating_idx").on(table.rating),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    photoUrl: text("photoUrl").notNull(),
    rawUrl: text("thumbnailUrl"),
    listingUrl: text("listingUrl"),
    altText: text("altText"),
    caption: text("caption"),
    isFeatured: boolean("isFeatured").default(false),
    isCover: boolean("isCover").default(false),
    sortOrder: integer("sortOrder").default(0),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check("photo_sort_order_positive", sql`"sortOrder" >= 0`),

    index("property_photos_is_featured_idx").on(table.isFeatured),
    index("property_photos_sort_order_idx").on(table.sortOrder),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const propertyPhotos = pgTable(
  "propertyPhotos",
  {
    propertyId: uuid("propertyId")
      .references(() => properties.id)
      .notNull(),
    photoId: uuid("photoId")
      .references(() => photos.id)
      .notNull(),
    key: text("key").notNull(),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.photoId] }),
    index("property_photos_property_id_idx").on(table.propertyId),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);
// export const propertyInfoSections = pgTable(
//   "propertyInfoSections",
//   {
//     id: uuid("id").primaryKey().defaultRandom(),
//     propertyId: uuid("propertyId")
//       .references(() => properties.id)
//       .notNull(),
//     sectionType: text("sectionType").notNull(),
//     title: text("title").notNull(),
//     content: text("content").notNull(),
//     isPublished: boolean("isPublished").default(true),

//     ...timestamps,
//     ...adminOrUserUpdateReference,
//   },
//   (table) => [setUserOrAdminUpdatedByConstraint(table)]
// );

// Discuss: why many-many relational faq? Store as json in property table?
export const faqs = pgTable(
  "faqs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    category: text("category"),
    weight: integer("weight").default(0),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [setUserOrAdminUpdatedByConstraint(table)]
);

// Discuss:
export const propertyFaqs = pgTable(
  "propertyFaqs",
  {
    propertyId: uuid("propertyId")
      .references(() => properties.id)
      .notNull(),
    faqId: uuid("faqId")
      .references(() => faqs.id)
      .notNull(),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.propertyId, table.faqId] }),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

// Discuss: store as json in property table?
export const propertyHouseRules = pgTable(
  "propertyHouseRules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("propertyId")
      .references(() => properties.id)
      .notNull(),
    ruleType: text("ruleType").notNull(),
    ruleText: text("ruleText").notNull(),
    icon: text("icon"),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [setUserOrAdminUpdatedByConstraint(table)]
);

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  color: text("color"),

  ...timestamps,
  ...adminUpdateReference,
});

export const propertyTags = pgTable(
  "property_tags",
  {
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, {
        onDelete: "cascade",
      }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    ...timestamps,
    ...adminUpdateReference,
  },
  (table) => [primaryKey({ columns: [table.propertyId, table.tagId] })]
);

export const cms = pgTable("cms", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").unique().notNull(),
  heading: text("heading").notNull(),
  subHeading: text("subHeading"),
  content: text("content").notNull(),
  slug: text("slug").unique().notNull(),

  photo: uuid("photo").references(() => photos.id),

  isActive: boolean("isActive").default(true),

  meta: jsonb("meta")
    .default(sql`'{}'::jsonb`)
    .$type<{
      metaTitle: string;
      metaDescription: string;
      metaUrl: string;
      metaImage: string;
    }>(),
  ...timestamps,
  ...adminUpdateReference,
});

export const carousel = pgTable("carousel", {
  id: uuid("id").primaryKey().defaultRandom(),

  heading: text("heading").notNull(),
  subHeading: text("subHeading"),
  weight: integer("weight").default(0),

  property: uuid("propertyId").references(() => properties.id),
  ...timestamps,
  ...adminUpdateReference,
});

export const singlePages = pgTable("singlePages ", {
  id: uuid("id").primaryKey().defaultRandom(),
  oldId: text("oldId").unique(),
  oldFaqId: text("oldFaqId").unique(),
  title: text("title").notNull(),
  slug: text("slug").unique().notNull(),
  meta: jsonb("meta")
    .default(sql`'{}'::jsonb`)
    .$type<{
      metaTitle?: string;
      metaDescription?: string;
      metaUrl?: string;
      metaImage?: string;
    }>(),
  isFaqsEnabled: boolean("isFaqsEnabled").default(false),
  faqs: jsonb("faqs")
    .$type<
      | {
          question: string;
          answer: string;
          isActive: boolean;
          weight: number;
        }[]
      | null
    >()
    .default(sql`'null'::jsonb`),
  ...timestamps,
  ...adminUpdateReference,
});

export const carouselPhotos = pgTable(
  "carouselPhotos",
  {
    carouselId: uuid("carouselId")
      .references(() => carousel.id, {
        onDelete: "cascade",
      })
      .notNull(),
    photoId: uuid("photoId")
      .references(() => photos.id, {
        onDelete: "cascade",
      })
      .notNull(),
    key: text("key").notNull(),
    ...timestamps,
    ...adminUpdateReference,
  },
  (table) => [
    primaryKey({ columns: [table.carouselId, table.photoId] }),
    index("carousel_photos_carousel_id_idx").on(table.carouselId),
    index("carousel_photos_photo_id_idx").on(table.photoId),
  ]
);

export const collections = pgTable("collections", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").unique().notNull(),
  description: text("description"),
  heading: text("heading"),
  slug: text("slug").unique(),
  weight: integer("weight").default(0).notNull(),
  hpc: integer("hpc"),
  logo: text("logo"),
  altText: text("altText"),
  isActive: boolean("isActive").default(true).notNull(),

  meta: jsonb("meta")
    .default(sql`'{}'::jsonb`)
    .$type<{
      metaTitle?: string;
      metaDescription?: string;
      metaUrl?: string;
      metaImage?: string;
    }>(),
  faqs: jsonb("faqs")
    .$type<any[]>()
    .default(sql`'[]'::jsonb`)
    .$type<
      {
        question: string;
        answer: string;
        isActive: boolean;
        weight: number;
      }[]
    >(),
  info: jsonb("info").$type<
    {
      title: string;
      content: string;
      isPublished: boolean;
    }[]
  >(),

  ...timestamps,
  ...adminUpdateReference,
});

export const collectionProperties = pgTable(
  "collectionProperties",
  {
    collectionId: uuid("collectionId")
      .references(() => collections.id, {
        onDelete: "cascade",
      })
      .notNull(),
    propertyId: uuid("propertyId")
      .references(() => properties.id, {
        onDelete: "cascade",
      })
      .notNull(),
    ...timestamps,
    ...adminUpdateReference,
  },
  (table) => [primaryKey({ columns: [table.collectionId, table.propertyId] })]
);

export const enquiryTypeEnum = pgEnum("enquiryType", [
  "contact_request",
  "property_enquiry",
  "event_enquiry",
  "general_contact",
  "booking_enquiry",
  "support_request",
  "partnership_enquiry",
  "media_enquiry",
]);

export const enquiryStatusEnum = pgEnum("enquiryStatus", [
  "pending",
  "in_progress",
  "resolved",
  "closed",
  "spam",
]);

export const enquiryPriorityEnum = pgEnum("enquiryPriority", [
  "low",
  "medium",
  "high",
  "urgent",
]);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    firstName: text("firstName").notNull(),
    lastName: text("lastName"),
    email: text("email").notNull(),
    phoneNumber: text("phoneNumber"),

    enquiryType: enquiryTypeEnum("enquiryType").notNull(),
    subject: text("subject").notNull(),
    message: text("message").notNull(),

    propertyId: uuid("propertyId").references(() => properties.id),

    eventDate: date("eventDate", { mode: "string" }),
    guestCount: integer("guestCount"),
    checkinDate: date("checkinDate", { mode: "string" }),
    checkoutDate: date("checkoutDate", { mode: "string" }),

    status: enquiryStatusEnum("status").default("pending").notNull(),

    responseMessage: text("responseMessage"),
    responseDate: timestamp("responseDate", {
      mode: "string",
      withTimezone: true,
    }),

    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    check(
      "guest_count_positive",
      sql`"guestCount" IS NULL OR "guestCount" > 0`
    ),
    check(
      "checkout_after_checkin_enquiry",
      sql`"checkoutDate" IS NULL OR "checkinDate" IS NULL OR "checkoutDate" > "checkinDate"`
    ),
    check(
      "event_date_future",
      sql`"eventDate" IS NULL OR "eventDate" >= CURRENT_DATE`
    ),

    index("enquiries_email_idx").on(table.email),
    index("enquiries_phone_idx").on(table.phoneNumber),
    index("enquiries_type_idx").on(table.enquiryType),
    index("enquiries_status_idx").on(table.status),
    index("enquiries_property_id_idx").on(table.propertyId),
    index("enquiries_created_at_idx").on(table.createdAt),
    // setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const settings = pgTable("settings", {
  id: text("id").primaryKey(),
  value: json("value"),
  description: text("description"),
  instafarmWatermarkUrl: text("instafarmWatermarkUrl"),
  listingWatermarkUrl: text("listingWatermarkUrl"),
  ...timestamps,
  ...adminUpdateReference,
});

export const extraPlans = pgTable(
  "extraPlans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").unique().notNull(),
    description: text("description"),
    price: integer("price").notNull(),
    category: text("category"),
    isActive: boolean("isActive").default(true),
    terms: text("terms"),

    ...timestamps,
    ...adminUpdateReference,
  },
  (table) => [
    check("extra_plan_price_positive", sql`"price" >= 0`),
    index("extra_plans_name_idx").on(table.name),
    index("extra_plans_is_active_idx").on(table.isActive),
  ]
);

export const ratePlans = pgTable(
  "ratePlans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    baseRate: integer("baseRate").notNull(),
    weekendRate: integer("weekendRate"),
    seasonalRate: integer("seasonalRate"),
    currency: text("currency").notNull().default("INR"),
    validFrom: text("validFrom"),
    validTo: text("validTo"),
    isActive: boolean("isActive").default(true).notNull(),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    index("rate_plans_name_idx").on(table.name),
    index("rate_plans_is_active_idx").on(table.isActive),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

export const spaces = pgTable("spaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),

  ...timestamps,
  ...adminUpdateReference,
});

export const spaceProperties = pgTable(
  "spaceProperties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyId: uuid("propertyId")
      .references(() => properties.id, {
        onDelete: "cascade",
      })
      .notNull(),
    photo: uuid("photoId").references(() => photos.id, {
      onDelete: "set null",
    }),
    name: text("name").unique().notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    ...timestamps,
    ...adminOrUserUpdateReference,
  },
  (table) => [
    index("space_properties_property_id_idx").on(table.propertyId),
    setUserOrAdminUpdatedByConstraint(table),
  ]
);

// For admin only tables, we need to check both createdBy and adminCreatedBy should not be null
export const adminOnlyTables = {
  propertyTypes: propertyTypes,
  activities: activities,
  activitiesOnProperties: activitiesOnProperties,
  amenities: amenities,
  amenitiesOnProperties: amenitiesOnProperties,
  safetyHygiene: safetyHygiene,
  safetyHygieneOnProperties: safetyHygieneOnProperties,
  states: states,
  cities: cities,
  areas: areas,
  admins: admins,
  ratePlans: ratePlans,
  settings: settings,
  cancellationPlans: cancellationPlans,
  specialDates: specialDates,
  cancellationPercentages: cancellationPercentages,
  tags: tags,
  propertyTags: propertyTags,
  cms: cms,
  carousel: carousel,
  carouselPhotos: carouselPhotos,
  collections: collections,
  collectionProperties: collectionProperties,
  spaces: spaces,
  extraPlans: extraPlans,
  faqs: faqs,
} as const;



export const tableHistoryRoleEnum = pgEnum("tableHistoryRoleEnum", [
  "Admin",
  "User",
]);
export const tableHistoryOperationEnum = pgEnum("tableHistoryOperationEnum", [
  "INSERT",
  "UPDATE",
  "DELETE",
]);

export const propertyDetailView = pgView("propertyDetailView").as((qb) =>
  qb
    .select({
      id: properties.id,
      propertyName: properties.propertyName,
      heading: properties.heading,
      propertyCode: properties.propertyCode,
      propertyCodeName: properties.propertyCodeName,
      description: properties.description,
      homeRulesTruths: properties.homeRulesTruths,
      allowCallBooking: properties.allowCallBooking,
      allowEnquiry: properties.allowEnquiry,
      allowOnlineBooking: properties.allowOnlineBooking,
      commissionPercentage: properties.commissionPercentage, // Fixed: use correct column name
      securityDeposit: properties.securityDeposit, // Fixed: use correct column name
      weekdayPrice: properties.weekdayPrice,
      weekendPrice: properties.weekendPrice,

      bedroomCount: properties.bedroomCount,
      bathroomCount: properties.bathroomCount,
      baseGuestCount: properties.baseGuestCount,
      maxGuestCount: properties.maxGuestCount,
      address: properties.address,
      areaId: properties.areaId,
      cityId: properties.cityId,
      areaSlug: sql<string>`${areas.slug}`.as("areaSlug"),
      citySlug: sql<string>`${cities.slug}`.as("citySlug"),
      stateId: cities.stateId,
      pincode: properties.pincode,
      propertyTypeId: properties.propertyTypeId,
      slug: properties.slug,
      showOnInstafarms: properties.showOnInstafarms,
      showOnListing: properties.showOnListing,
      weight: properties.weight,
      createdAt: properties.createdAt,
      updatedAt: properties.updatedAt,
      createdBy: properties.createdBy,
      updatedBy: properties.updatedBy,
      adminCreatedBy: properties.adminCreatedBy,
      adminUpdatedBy: properties.adminUpdatedBy,

      // Additional property fields
      latitude: properties.latitude,
      longitude: properties.longitude,
      checkinTime: properties.checkinTime,
      checkoutTime: properties.checkoutTime,
      doubleBedCount: properties.doubleBedCount,
      singleBedCount: properties.singleBedCount,
      mattressCount: properties.mattressCount,
      jarvisSyncPropertyId: properties.jarvisSyncPropertyId,

      defaultGstPercentage: properties.defaultGstPercentage,
      daywisePrice: properties.daywisePrice,
      // Day-wise pricing

      weekdayAdultExtraGuestCharge: properties.weekdayAdultExtraGuestCharge,
      weekdayChildExtraGuestCharge: properties.weekdayChildExtraGuestCharge,
      weekdayInfantExtraGuestCharge: properties.weekdayInfantExtraGuestCharge,
      weekdayBaseGuestCount: properties.weekdayBaseGuestCount,
      weekdayDiscount: properties.weekdayDiscount,

      weekendAdultExtraGuestCharge: properties.weekendAdultExtraGuestCharge,
      weekendChildExtraGuestCharge: properties.weekendChildExtraGuestCharge,
      weekendInfantExtraGuestCharge: properties.weekendInfantExtraGuestCharge,
      weekendBaseGuestCount: properties.weekendBaseGuestCount,
      weekendDiscount: properties.weekendDiscount,

      weekendSaturdayPrice: properties.weekendSaturdayPrice,
      weekendSaturdayAdultExtraGuestCharge:
        properties.weekendSaturdayAdultExtraGuestCharge,
      weekendSaturdayChildExtraGuestCharge:
        properties.weekendSaturdayChildExtraGuestCharge,
      weekendSaturdayInfantExtraGuestCharge:
        properties.weekendSaturdayInfantExtraGuestCharge,
      weekendSaturdayBaseGuestCount: properties.weekendSaturdayBaseGuestCount,
      weekendSaturdayDiscount: properties.weekendSaturdayDiscount,

      mondayPrice: properties.mondayPrice,
      tuesdayPrice: properties.tuesdayPrice,
      wednesdayPrice: properties.wednesdayPrice,
      thursdayPrice: properties.thursdayPrice,
      fridayPrice: properties.fridayPrice,
      saturdayPrice: properties.saturdayPrice,
      sundayPrice: properties.sundayPrice,
      mondayAdultExtraGuestCharge: properties.mondayAdultExtraGuestCharge,
      mondayChildExtraGuestCharge: properties.mondayChildExtraGuestCharge,
      mondayInfantExtraGuestCharge: properties.mondayInfantExtraGuestCharge,
      mondayBaseGuestCount: properties.mondayBaseGuestCount,
      mondayDiscount: properties.mondayDiscount,
      tuesdayAdultExtraGuestCharge: properties.tuesdayAdultExtraGuestCharge,
      tuesdayChildExtraGuestCharge: properties.tuesdayChildExtraGuestCharge,
      tuesdayInfantExtraGuestCharge: properties.tuesdayInfantExtraGuestCharge,
      tuesdayBaseGuestCount: properties.tuesdayBaseGuestCount,
      tuesdayDiscount: properties.tuesdayDiscount,
      wednesdayAdultExtraGuestCharge: properties.wednesdayAdultExtraGuestCharge,
      wednesdayChildExtraGuestCharge: properties.wednesdayChildExtraGuestCharge,
      wednesdayInfantExtraGuestCharge:
        properties.wednesdayInfantExtraGuestCharge,
      wednesdayBaseGuestCount: properties.wednesdayBaseGuestCount,
      wednesdayDiscount: properties.wednesdayDiscount,
      thursdayAdultExtraGuestCharge: properties.thursdayAdultExtraGuestCharge,
      thursdayChildExtraGuestCharge: properties.thursdayChildExtraGuestCharge,
      thursdayInfantExtraGuestCharge: properties.thursdayInfantExtraGuestCharge,
      thursdayBaseGuestCount: properties.thursdayBaseGuestCount,
      thursdayDiscount: properties.thursdayDiscount,
      fridayAdultExtraGuestCharge: properties.fridayAdultExtraGuestCharge,
      fridayChildExtraGuestCharge: properties.fridayChildExtraGuestCharge,
      fridayInfantExtraGuestCharge: properties.fridayInfantExtraGuestCharge,
      fridayBaseGuestCount: properties.fridayBaseGuestCount,
      fridayDiscount: properties.fridayDiscount,
      saturdayAdultExtraGuestCharge: properties.saturdayAdultExtraGuestCharge,
      saturdayChildExtraGuestCharge: properties.saturdayChildExtraGuestCharge,
      saturdayInfantExtraGuestCharge: properties.saturdayInfantExtraGuestCharge,
      saturdayBaseGuestCount: properties.saturdayBaseGuestCount,
      saturdayDiscount: properties.saturdayDiscount,
      sundayAdultExtraGuestCharge: properties.sundayAdultExtraGuestCharge,
      sundayChildExtraGuestCharge: properties.sundayChildExtraGuestCharge,
      sundayInfantExtraGuestCharge: properties.sundayInfantExtraGuestCharge,
      sundayBaseGuestCount: properties.sundayBaseGuestCount,
      sundayDiscount: properties.sundayDiscount,

      // Location data
      state: states.state,
      city: cities.city,
      area: areas.area,
      propertyTypeName: propertyTypes.name,

      // All aggregated JSON data in one view using subqueries

      specialDates: sql<any[]>`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', sd.id,
                'date', sd."date",
                'price', sd.price,
                'adultExtraGuestCharge',sd."adultExtraGuestCharge",
                'childExtraGuestCharge', sd."childExtraGuestCharge",
                'infantExtraGuestCharge', sd."infantExtraGuestCharge",
                'baseGuestCount', sd."baseGuestCount",
                'discount', sd.discount
              ) ORDER BY sd."date"
            ) FROM "specialDates" sd
            WHERE sd."propertyId" = properties.id),
            '[]'::json
          )`.as("specialDates"),
      spaces: sql<any[]>`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', sp.id,
                'name', sp.name,
                'photo', p."photoUrl",
                'title', sp.title,
                'description', sp.description
              ) ORDER BY sp."createdAt"
            ) FROM "spaceProperties" sp
            JOIN photos p ON sp."photoId" = p.id
            WHERE sp."propertyId" = properties.id),
            '[]'::json
          )
        `.as("spaces"),

      amenities: sql<
        {
          id: string;
          name: string;
          icon: string;
          weight: number;
          type: "amenities";
          paid?: number | null;
          usp?: number | null;
        }[]
      >`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', a.id,
                'name', a.name,
                'icon', a.icon,
                'weight', a.weight,
                'type', 'amenities',
                'paid', CASE WHEN a."isPaid" THEN 1 ELSE NULL END,
                'usp', CASE WHEN a."isUSP" THEN 1 ELSE NULL END
              ) ORDER BY a.weight
            ) FROM amenities a
            JOIN "amenitiesOnProperties" aop ON a.id = aop."amenityId"
            WHERE aop."propertyId" = properties.id),
            '[]'::json
          )
        `.as("amenities"),

      activities: sql<
        {
          id: string;
          name: string;
          icon: string;
          weight: number;
          type: "activities";
          paid?: number | null;
          usp?: number | null;
        }[]
      >`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', act.id,
                'name', act.name,
                'icon', act.icon,
                'weight', act.weight,
                'type', 'activities',
                'paid', CASE WHEN act."isPaid" THEN 1 ELSE NULL END,
                'usp', CASE WHEN act."isUSP" THEN 1 ELSE NULL END
              ) ORDER BY act.weight
            ) FROM activities act
            JOIN "activitiesOnProperties" acop ON act.id = acop."activityId"
            WHERE acop."propertyId" = properties.id),
            '[]'::json
          )
        `.as("activities"),

      safetyHygiene: sql<
        {
          id: string;
          name: string;
          icon: string;
        }[]
      >`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', sh.id,
                'name', sh.name,
                'icon', sh.icon
              )
            ) FROM "safetyHygiene" sh
            JOIN "safetyHygieneOnProperties" shop ON sh.id = shop."safetyHygieneId"
            WHERE shop."propertyId" = properties.id),
            '[]'::json
          )
        `.as("safetyHygiene"),

      faqs: properties.faqs,

      gallery: sql<
        {
          id: string;
          url: string;
          name: string;
          order: number;
          altText: string | null;
          cover: number | null;
          waterMarked: boolean;
          tag: string | null;
        }[]
      >`
          COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', p."sortOrder",
                'url', p."photoUrl",
                'name', p.caption,
                'order', p."sortOrder",
                'altText', p."altText",
                'cover', CASE WHEN p."isCover" THEN p."sortOrder" ELSE NULL END,
                'waterMarked', false,
                'tag', pp."key"
              ) ORDER BY p."sortOrder"
            ) FROM photos p
            JOIN "propertyPhotos" pp ON p.id = pp."photoId"
            WHERE pp."propertyId" = properties.id),
            '[]'::json
          )
        `.as("gallery"),

      manager: sql<{
        id: string;
        name: string;
        email: string;
        phone: string;
      }>`
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "managersOnProperties" mop ON u.id = mop."managerId"
          WHERE mop."propertyId" = properties.id LIMIT 1)
        `.as("manager"),

      caretaker: sql<{
        id: string;
        name: string;
        email: string;
        phone: string;
      }>`
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "caretakersOnProperties" cop ON u.id = cop."caretakerId"
          WHERE cop."propertyId" = properties.id LIMIT 1)
        `.as("caretaker"),

      owner: sql<{
        id: string;
        name: string;
        email: string;
        phone: string;
      }>`
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "ownersOnProperties" oop ON u.id = oop."ownerId"
          WHERE oop."propertyId" = properties.id LIMIT 1)
        `.as("owner"),
      section: properties.sections,

      bookedDates: sql<string[]>`
        COALESCE(
          (SELECT json_agg(bd."blockedDate")
            FROM "blockedDates" bd
            WHERE bd."propertyId" = properties.id
          ),
          '[]'
        )
      `.as("bookedDates"),
      discountPlan: sql<{
        id: string;
        name: string;
        discounts: {
          id: string;
          minDays: number;
          discountPercentage: number | null;
          flatDiscount: number | null;
        }[];
      }>`
          (SELECT json_build_object(
            'id', dp.id,
            'name', dp.name,
            'discounts', COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id', dpv.id,
                    'minDays', dpv."minDays",
                    'discountPercentage', dpv."discountPercentage",
                    'flatDiscount', dpv."flatDiscount"
                  ) ORDER BY dpv."minDays"
                )
                FROM "discountPlansValues" dpv
                WHERE dpv."discountPlanId" = dp.id
              ),
              '[]'::json
            )
          ) FROM "propertyDiscountPlans" pdp
          JOIN "discountPlans" dp ON pdp."discountPlanId" = dp.id
          WHERE pdp."propertyId" = properties.id LIMIT 1)
        `.as("discountPlan"),

      shortTermCancellationPlan: sql<{
        id: string;
        name: string;
        isActive: boolean;
      }>`
          (SELECT json_build_object(
            'id', pcp."cancellationPlanId",
            'name', cp.name,
            'isActive', cp."isActive",
            'policy',pcp.policy,
            'refunds', COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id', cpp.id,
                    'lessThan', cpp."lessThan",
                    'days', cpp."days",
                    'percentage', cpp."percentage"
                  ) ORDER BY cpp."days"
                )
                FROM "cancellationPercentages" cpp
                WHERE cpp."cancellationPlanId" = cp.id
              ),
              '[]'::json
            )
          ) FROM "propertyCancellationPlans" pcp
          JOIN "cancellationPlans" cp ON pcp."cancellationPlanId" = cp.id
          WHERE pcp."propertyId" = properties.id AND pcp.type = 'shortterm' LIMIT 1)
        `.as("shortTermCancellationPlan"),
      longTermCancellationPlan: sql<{
        id: string;
        name: string;
        isActive: boolean;
      }>`
          (SELECT json_build_object(
            'id', pcp."cancellationPlanId",
            'name', cp.name,
            'isActive', cp."isActive",
            'policy',pcp.policy,
             'refunds', COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id', cpp.id,
                    'lessThan', cpp."lessThan",
                    'days', cpp."days",
                    'percentage', cpp."percentage"
                  ) ORDER BY cpp."days"
                )
                FROM "cancellationPercentages" cpp
                WHERE cpp."cancellationPlanId" = cp.id
              ),
              '[]'::json
            )
          ) FROM "propertyCancellationPlans" pcp
          JOIN "cancellationPlans" cp ON pcp."cancellationPlanId" = cp.id
          WHERE pcp."propertyId" = properties.id AND pcp.type='longterm' LIMIT 1)
        `.as("longTermCancellationPlan"),
    })
    .from(properties)
    .leftJoin(areas, eq(properties.areaId, areas.id))
    .leftJoin(cities, eq(areas.cityId, cities.id))
    .leftJoin(states, eq(cities.stateId, states.id))
    .leftJoin(propertyTypes, eq(properties.propertyTypeId, propertyTypes.id))
    .leftJoin(specialDates, eq(properties.id, specialDates.propertyId))
);

export const areaDetailView = pgView("areaDetailView").as((qb) =>
  qb
    .select({
      id: areas.id,
      area: areas.area,
      weight: areas.weight,
      featured: areas.featured,
      slug: areas.slug,
      stateId: cities.stateId,
      cityId: areas.cityId,
      createdAt: areas.createdAt,
      updatedAt: areas.updatedAt,
      adminCreatedBy: areas.adminCreatedBy,
      adminUpdatedBy: areas.adminUpdatedBy,

      state: states.state,
      stateSlug: sql<string>`${states.slug}`.as("stateSlug"),
      city: cities.city,
      citySlug: sql<string>`${cities.slug}`.as("citySlug"),

      faqs: areas.faqs,

      metadata: areas.meta,
      information: areas.areaInfo,
    })
    .from(areas)
    .leftJoin(cities, eq(areas.cityId, cities.id))
    .leftJoin(states, eq(cities.stateId, states.id))
);


// New listing system tables

export const listingUsers = pgTable("listingUsers", {
  id: uuid("id").primaryKey().defaultRandom(),
  mobileNumber: varchar("mobileNumber", { length: 256 }).notNull(),
  name: text("name").notNull(),
  email: varchar("email", { length: 256 }),
  gender: genderEnum("gender"),
  whatsappNumber: varchar("whatsappNumber", { length: 256 }),
  ...timestamps,
}, (table) => [
  index("listing_users_mobile_number_idx").on(table.mobileNumber),
  index("listing_users_email_idx").on(table.email),
]);

export const contactEnquiry = pgTable("contactEnquiry", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingUserId: uuid("listingUserId")
    .notNull()
    .references(() => listingUsers.id, {
      onDelete: "cascade",
    }),
  propertyId: uuid("propertyId")
    .notNull()
    .references(() => properties.id, {
      onDelete: "cascade",
    }),
  guestSize: integer("guestSize").notNull(),
  gatheringType: gatheringTypeEnum("gatheringType").notNull(),
  checkInDate: date("checkInDate", { mode: "string" }).notNull(),
  checkOutDate: date("checkOutDate", { mode: "string" }).notNull(),
  ...timestamps,
}, (table) => [
  check("guest_size_positive", sql`"guestSize" > 0`),
  check("checkout_after_checkin_contact", sql`"checkOutDate" > "checkInDate"`),
  index("contact_enquiry_listing_user_id_idx").on(table.listingUserId),
  index("contact_enquiry_property_id_idx").on(table.propertyId),
  index("contact_enquiry_created_at_idx").on(table.createdAt),
]);

export const viewEnquiry = pgTable("viewEnquiry", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingUserId: uuid("listingUserId")
    .notNull()
    .references(() => listingUsers.id, {
      onDelete: "cascade",
    }),
  propertyId: uuid("propertyId")
    .notNull()
    .references(() => properties.id, {
      onDelete: "cascade",
    }),
  eventType: eventTypeEnum("eventType").notNull(),
  eventMetadata: jsonb("eventMetadata").default(sql`'{}'::jsonb`),
  ...timestamps,
}, (table) => [
  index("view_enquiry_listing_user_id_idx").on(table.listingUserId),
  index("view_enquiry_property_id_idx").on(table.propertyId),
  index("view_enquiry_event_type_idx").on(table.eventType),
  index("view_enquiry_created_at_idx").on(table.createdAt),
]);

export const searchQuery = pgTable("searchQuery", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingUserId: uuid("listingUserId")
    .notNull()
    .references(() => listingUsers.id, {
      onDelete: "cascade",
    }),
  areaId: uuid("areaId").references(() => areas.id, {
    onDelete: "set null",
  }),
  cityId: uuid("cityId").references(() => cities.id, {
    onDelete: "set null",
  }),
  stateId: uuid("stateId").references(() => states.id, {
    onDelete: "set null",
  }),
  guestCount: integer("guestCount"),
  budgetMin: integer("budgetMin"),
  budgetMax: integer("budgetMax"),
  totalResults: integer("totalResults"),
  ...timestamps,
}, (table) => [
  check("guest_count_positive", sql`"guestCount" IS NULL OR "guestCount" > 0`),
  check("budget_min_positive", sql`"budgetMin" IS NULL OR "budgetMin" >= 0`),
  check("budget_max_positive", sql`"budgetMax" IS NULL OR "budgetMax" >= 0`),
  check("budget_max_greater_min", sql`"budgetMax" IS NULL OR "budgetMin" IS NULL OR "budgetMax" >= "budgetMin"`),
  check("total_results_positive", sql`"totalResults" IS NULL OR "totalResults" >= 0`),
  index("search_query_listing_user_id_idx").on(table.listingUserId),
  index("search_query_area_id_idx").on(table.areaId),
  index("search_query_city_id_idx").on(table.cityId),
  index("search_query_state_id_idx").on(table.stateId),
  index("search_query_created_at_idx").on(table.createdAt),
]);

export const whatsappLog = pgTable("whatsappLog", {
  id: uuid("id").primaryKey().defaultRandom(),
  contactEnquiryId: uuid("contactEnquiryId")
    .notNull()
    .references(() => contactEnquiry.id, {
      onDelete: "cascade",
    }),
  messageBody: text("messageBody").notNull(),
  status: whatsappStatusEnum("status").notNull().default("PENDING"),
  sentAt: timestamp("sentAt", { withTimezone: true, mode: "string" }),
  deliveredAt: timestamp("deliveredAt", { withTimezone: true, mode: "string" }),
  failedReason: text("failedReason"),
  toUserId: uuid("toUserId")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),
  ...timestamps,
}, (table) => [
  index("whatsapp_log_contact_enquiry_id_idx").on(table.contactEnquiryId),
  index("whatsapp_log_status_idx").on(table.status),
  index("whatsapp_log_to_user_id_idx").on(table.toUserId),
  index("whatsapp_log_created_at_idx").on(table.createdAt),
]);

// adding new bank related tables can be removed later

export const bankDetails = pgTable("bankDetails", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountHolderName: text("accountHolderName").notNull(),
  accountNumber: varchar("accountNumber", { length: 32 }).notNull(),
  ifscCode: varchar("ifscCode", { length: 20 }).notNull(),
  bankName: text("bankName").notNull(),
  branch: text("branch"),
  createdAt: timestamp("createdAt").defaultNow(),
});


export const bankDetailsOnProperties = pgTable("bankDetailsOnProperties", {
  bankDetailId: uuid("bankDetailId")
    .notNull()
    .references(() => bankDetails.id, { onDelete: "cascade" }),
  propertyId: uuid("propertyId")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),
}, (table) => ({
  pk: primaryKey({ columns: [table.bankDetailId, table.propertyId] }),
}));

// Update table exports to include new listing system tables
export const userAccessibleTables = {
  users: users,
  ownersOnProperties: ownersOnProperties,
  managersOnProperties: managersOnProperties,
  caretakersOnProperties: caretakersOnProperties,
  properties: properties,
  customers: customers,
  cancellations: cancellations,
  bookings: bookings,
  payments: payments,
  discountPlans: discountPlans,
  discountPlansValues: discountPlansValues,
  coupons: coupons,
  propertyCoupons: propertyCoupons,
  propertyDiscountPlans: propertyDiscountPlans,
  propertyCancellationPlans: propertyCancellationPlans,
  blockedDates: blockedDates,
  reviews: reviews,
  photos: photos,
  propertyPhotos: propertyPhotos,
  // propertyInfoSections: propertyInfoSections,
  propertyHouseRules: propertyHouseRules,
  enquiries: enquiries,
  spaceProperties: spaceProperties,
  // New listing system tables
  listingUsers: listingUsers,
  contactEnquiry: contactEnquiry,
  viewEnquiry: viewEnquiry,
  searchQuery: searchQuery,
  whatsappLog: whatsappLog,
} as const;

export const allTables = {
  ...userAccessibleTables,
  ...adminOnlyTables,
} as const;

export const tableNameEnum = pgEnum(
  "tableNameEnum",
  Object.keys(allTables) as [string, ...string[]]
);

export const tableHistory = pgTable(
  "tableHistory",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    operationPerformedByAdminId: uuid("operationPerformedByAdminId"),
    operationPerformedByUserId: uuid("operationPerformedByUserId"),
    affectedId: uuid("affectedId"),
    tableName: tableNameEnum("tableName").notNull(),
    operation: tableHistoryOperationEnum("operation").notNull(),
    data: json("data").notNull(),
  },
  (table) => [
    index("operationPerformedByAdminId").on(table.operationPerformedByAdminId),
    index("operationPerformedByUserId").on(table.operationPerformedByUserId),
    index("affectedId_idx").on(table.affectedId),
    index("tableName_idx").on(table.tableName),
    index("operation_idx").on(table.operation),
  ]
);