CREATE TYPE "public"."bookingType" AS ENUM('Online', 'Offline');--> statement-breakpoint
CREATE TYPE "public"."cancellationPlanType" AS ENUM('longterm', 'shortterm');--> statement-breakpoint
CREATE TYPE "public"."cancellationTypeEnum" AS ENUM('Online', 'Offline');--> statement-breakpoint
CREATE TYPE "public"."enquiryPriority" AS ENUM('low', 'medium', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "public"."enquiryStatus" AS ENUM('pending', 'in_progress', 'resolved', 'closed', 'spam');--> statement-breakpoint
CREATE TYPE "public"."enquiryType" AS ENUM('contact_request', 'property_enquiry', 'event_enquiry', 'general_contact', 'booking_enquiry', 'support_request', 'partnership_enquiry', 'media_enquiry');--> statement-breakpoint
CREATE TYPE "public"."eventType" AS ENUM('VIEW_PROPERTY', 'LIKE', 'SHARE', 'CONTACT_CLICK');--> statement-breakpoint
CREATE TYPE "public"."gatheringType" AS ENUM('Friends', 'Wedding', 'Corporate', 'Family');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('Male', 'Female', 'Other');--> statement-breakpoint
CREATE TYPE "public"."paymentModeEnum" AS ENUM('Cash', 'Online');--> statement-breakpoint
CREATE TYPE "public"."paymentTypeEnum" AS ENUM('Security Deposit', 'Rent');--> statement-breakpoint
CREATE TYPE "public"."refundStatusEnum" AS ENUM('Pending', 'Completed');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('Owner', 'Manager', 'Caretaker');--> statement-breakpoint
CREATE TYPE "public"."tableHistoryOperationEnum" AS ENUM('INSERT', 'UPDATE', 'DELETE');--> statement-breakpoint
CREATE TYPE "public"."tableHistoryRoleEnum" AS ENUM('Admin', 'User');--> statement-breakpoint
CREATE TYPE "public"."tableNameEnum" AS ENUM('users', 'ownersOnProperties', 'managersOnProperties', 'caretakersOnProperties', 'properties', 'customers', 'cancellations', 'bookings', 'payments', 'discountPlans', 'discountPlansValues', 'coupons', 'propertyCoupons', 'propertyDiscountPlans', 'propertyCancellationPlans', 'blockedDates', 'reviews', 'photos', 'propertyPhotos', 'propertyHouseRules', 'enquiries', 'spaceProperties', 'listingUsers', 'contactEnquiry', 'viewEnquiry', 'searchQuery', 'whatsappLog', 'propertyTypes', 'activities', 'activitiesOnProperties', 'amenities', 'amenitiesOnProperties', 'safetyHygiene', 'safetyHygieneOnProperties', 'states', 'cities', 'areas', 'admins', 'ratePlans', 'settings', 'cancellationPlans', 'specialDates', 'cancellationPercentages', 'tags', 'propertyTags', 'cms', 'carousel', 'carouselPhotos', 'collections', 'collectionProperties', 'spaces', 'extraPlans', 'faqs');--> statement-breakpoint
CREATE TYPE "public"."transactionTypeEnum" AS ENUM('Credit', 'Debit');--> statement-breakpoint
CREATE TYPE "public"."webhookstatus" AS ENUM('PENDING', 'PROCESSED');--> statement-breakpoint
CREATE TYPE "public"."whatsappStatus" AS ENUM('PENDING', 'SENT', 'DELIVERED', 'FAILED');--> statement-breakpoint
CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"icon" text NOT NULL,
	"weight" integer,
	"isPaid" boolean DEFAULT false NOT NULL,
	"isUSP" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "activities_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "activitiesOnProperties" (
	"propertyId" uuid NOT NULL,
	"activityId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "activitiesOnProperties_propertyId_activityId_pk" PRIMARY KEY("propertyId","activityId"),
	CONSTRAINT "updateref_constraint" CHECK (("activitiesOnProperties"."adminCreatedBy" IS NOT NULL OR "activitiesOnProperties"."createdBy" IS NOT NULL) AND ("activitiesOnProperties"."adminUpdatedBy" IS NOT NULL OR "activitiesOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "admins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"firstName" varchar NOT NULL,
	"lastName" varchar,
	"email" varchar NOT NULL,
	"phoneNumber" varchar NOT NULL,
	"gender" "gender",
	"whatsappNumber" varchar,
	"alternateContact" varchar,
	"addressDetails" json DEFAULT '{}'::json,
	"loginAt" timestamp with time zone,
	"logoutAt" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "admins_email_unique" UNIQUE("email"),
	CONSTRAINT "admins_phoneNumber_unique" UNIQUE("phoneNumber")
);
--> statement-breakpoint
CREATE TABLE "amenities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"icon" text NOT NULL,
	"weight" integer,
	"isPaid" boolean DEFAULT false NOT NULL,
	"isUSP" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "amenities_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "amenitiesOnProperties" (
	"propertyId" uuid NOT NULL,
	"amenityId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "amenitiesOnProperties_propertyId_amenityId_pk" PRIMARY KEY("propertyId","amenityId"),
	CONSTRAINT "updateref_constraint" CHECK (("amenitiesOnProperties"."adminCreatedBy" IS NOT NULL OR "amenitiesOnProperties"."createdBy" IS NOT NULL) AND ("amenitiesOnProperties"."adminUpdatedBy" IS NOT NULL OR "amenitiesOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "areas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"area" text NOT NULL,
	"weight" numeric(5, 2) DEFAULT '0' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"slug" text,
	"cityId" uuid,
	"areaInfo" jsonb DEFAULT '{}'::jsonb,
	"faqs" jsonb DEFAULT '[]'::jsonb,
	"meta" jsonb DEFAULT '{}'::jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "areas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "bankDetails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"accountHolderName" text NOT NULL,
	"accountNumber" varchar(32) NOT NULL,
	"ifscCode" varchar(20) NOT NULL,
	"bankName" text NOT NULL,
	"branch" text,
	"createdAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bankDetailsOnProperties" (
	"bankDetailId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	CONSTRAINT "bankDetailsOnProperties_bankDetailId_propertyId_pk" PRIMARY KEY("bankDetailId","propertyId")
);
--> statement-breakpoint
CREATE TABLE "blockedDates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"blockedDate" date NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "property_date_blocked" UNIQUE("propertyId","blockedDate"),
	CONSTRAINT "updateref_constraint" CHECK (("blockedDates"."adminCreatedBy" IS NOT NULL OR "blockedDates"."createdBy" IS NOT NULL) AND ("blockedDates"."adminUpdatedBy" IS NOT NULL OR "blockedDates"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"customerId" uuid NOT NULL,
	"bookingType" "bookingType" NOT NULL,
	"bookingSource" text,
	"adultCount" integer NOT NULL,
	"childrenCount" integer NOT NULL,
	"infantCount" integer NOT NULL,
	"checkinDate" date NOT NULL,
	"checkoutDate" date NOT NULL,
	"bookingRemarks" text,
	"specialRequests" text,
	"rentalCharge" real NOT NULL,
	"extraGuestCharge" real NOT NULL,
	"ownerDiscount" real NOT NULL,
	"multipleNightsDiscount" real NOT NULL,
	"couponDiscount" real NOT NULL,
	"totalDiscount" real NOT NULL,
	"gstAmount" real NOT NULL,
	"gstPercentage" real NOT NULL,
	"otaCommission" real NOT NULL,
	"paymentGatewayCharge" real NOT NULL,
	"netOwnerRevenue" real NOT NULL,
	"isPaid" boolean NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "adult_count_positive" CHECK ("adultCount" > 0),
	CONSTRAINT "children_count_positive" CHECK ("childrenCount" >= 0),
	CONSTRAINT "infant_count_positive" CHECK ("infantCount" >= 0),
	CONSTRAINT "checkout_after_checkin" CHECK ("checkoutDate" > "checkinDate"),
	CONSTRAINT "rental_charge_positive" CHECK ("rentalCharge" >= 0),
	CONSTRAINT "booking_gst_percentage_valid" CHECK ("gstPercentage" >= 0 AND "gstPercentage" <= 100),
	CONSTRAINT "updateref_constraint" CHECK (("bookings"."adminCreatedBy" IS NOT NULL OR "bookings"."createdBy" IS NOT NULL) AND ("bookings"."adminUpdatedBy" IS NOT NULL OR "bookings"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "cancellationPercentages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cancellationPlanId" uuid NOT NULL,
	"percentage" numeric(5, 2) NOT NULL,
	"days" integer NOT NULL,
	"lessThan" boolean DEFAULT true,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cancellationPlans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"isActive" boolean DEFAULT true,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "cancellationPlans_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "cancellations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bookingId" uuid NOT NULL,
	"refundAmount" real NOT NULL,
	"refundStatus" "refundStatusEnum" NOT NULL,
	"cancellationType" "cancellationTypeEnum" NOT NULL,
	"referencePersonId" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "updateref_constraint" CHECK (("cancellations"."adminCreatedBy" IS NOT NULL OR "cancellations"."createdBy" IS NOT NULL) AND ("cancellations"."adminUpdatedBy" IS NOT NULL OR "cancellations"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "caretakersOnProperties" (
	"caretakerId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "caretakersOnProperties_caretakerId_propertyId_pk" PRIMARY KEY("caretakerId","propertyId"),
	CONSTRAINT "updateref_constraint" CHECK (("caretakersOnProperties"."adminCreatedBy" IS NOT NULL OR "caretakersOnProperties"."createdBy" IS NOT NULL) AND ("caretakersOnProperties"."adminUpdatedBy" IS NOT NULL OR "caretakersOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "carousel" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"heading" text NOT NULL,
	"subHeading" text,
	"weight" integer DEFAULT 0,
	"propertyId" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "carouselPhotos" (
	"carouselId" uuid NOT NULL,
	"photoId" uuid NOT NULL,
	"key" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "carouselPhotos_carouselId_photoId_pk" PRIMARY KEY("carouselId","photoId")
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"city" text NOT NULL,
	"slug" text,
	"weight" numeric(5, 2) DEFAULT '0' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"stateId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "cities_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "cms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"heading" text NOT NULL,
	"subHeading" text,
	"content" text NOT NULL,
	"slug" text NOT NULL,
	"photo" uuid,
	"isActive" boolean DEFAULT true,
	"meta" jsonb DEFAULT '{}'::jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "cms_title_unique" UNIQUE("title"),
	CONSTRAINT "cms_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "collectionProperties" (
	"collectionId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "collectionProperties_collectionId_propertyId_pk" PRIMARY KEY("collectionId","propertyId")
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"heading" text,
	"slug" text,
	"weight" integer DEFAULT 0 NOT NULL,
	"hpc" integer,
	"logo" text,
	"altText" text,
	"isActive" boolean DEFAULT true NOT NULL,
	"meta" jsonb DEFAULT '{}'::jsonb,
	"faqs" jsonb DEFAULT '[]'::jsonb,
	"info" jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "collections_name_unique" UNIQUE("name"),
	CONSTRAINT "collections_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "contactEnquiry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listingUserId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"guestSize" integer NOT NULL,
	"gatheringType" "gatheringType" NOT NULL,
	"checkInDate" date NOT NULL,
	"checkOutDate" date NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_size_positive" CHECK ("guestSize" > 0),
	CONSTRAINT "checkout_after_checkin_contact" CHECK ("checkOutDate" > "checkInDate")
);
--> statement-breakpoint
CREATE TABLE "coupons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"discountPercentage" numeric(5, 2),
	"flatDiscount" integer,
	"minBookingAmount" integer NOT NULL,
	"maxDiscountAmount" integer NOT NULL,
	"applicableDays" jsonb,
	"isActive" boolean DEFAULT true,
	"maxUses" integer DEFAULT 0 NOT NULL,
	"usedCount" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "coupons_code_unique" UNIQUE("code"),
	CONSTRAINT "coupon_discount_percentage_valid" CHECK ("discountPercentage" IS NULL OR ("discountPercentage" > 0 AND "discountPercentage" <= 100)),
	CONSTRAINT "min_booking_amount_positive" CHECK ("minBookingAmount" >= 0),
	CONSTRAINT "max_discount_amount_positive" CHECK ("maxDiscountAmount" >= 0),
	CONSTRAINT "flat_or_percentage" CHECK (("flatDiscount" IS NOT NULL AND "discountPercentage" IS NULL) OR ("flatDiscount" IS NULL AND "discountPercentage" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"firstName" varchar NOT NULL,
	"lastName" varchar,
	"email" text,
	"dob" date,
	"mobileNumber" varchar(20) NOT NULL,
	"gender" "gender" NOT NULL,
	"favorites" json DEFAULT '[]'::json,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discountPlans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "discountPlans_name_unique" UNIQUE("name"),
	CONSTRAINT "updateref_constraint" CHECK (("discountPlans"."adminCreatedBy" IS NOT NULL OR "discountPlans"."createdBy" IS NOT NULL) AND ("discountPlans"."adminUpdatedBy" IS NOT NULL OR "discountPlans"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "discountPlansValues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"discountPlanId" uuid NOT NULL,
	"minDays" integer NOT NULL,
	"discountPercentage" numeric(5, 2),
	"flatDiscount" integer,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid
);
--> statement-breakpoint
CREATE TABLE "enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"firstName" text NOT NULL,
	"lastName" text,
	"email" text NOT NULL,
	"phoneNumber" text,
	"enquiryType" "enquiryType" NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"propertyId" uuid,
	"eventDate" date,
	"guestCount" integer,
	"checkinDate" date,
	"checkoutDate" date,
	"status" "enquiryStatus" DEFAULT 'pending' NOT NULL,
	"responseMessage" text,
	"responseDate" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "guest_count_positive" CHECK ("guestCount" IS NULL OR "guestCount" > 0),
	CONSTRAINT "checkout_after_checkin_enquiry" CHECK ("checkoutDate" IS NULL OR "checkinDate" IS NULL OR "checkoutDate" > "checkinDate"),
	CONSTRAINT "event_date_future" CHECK ("eventDate" IS NULL OR "eventDate" >= CURRENT_DATE)
);
--> statement-breakpoint
CREATE TABLE "extraPlans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"price" integer NOT NULL,
	"category" text,
	"isActive" boolean DEFAULT true,
	"terms" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "extraPlans_name_unique" UNIQUE("name"),
	CONSTRAINT "extra_plan_price_positive" CHECK ("price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "ezWebhookData" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reqBody" json,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" text,
	"weight" integer DEFAULT 0,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "updateref_constraint" CHECK (("faqs"."adminCreatedBy" IS NOT NULL OR "faqs"."createdBy" IS NOT NULL) AND ("faqs"."adminUpdatedBy" IS NOT NULL OR "faqs"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "listingUsers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobileNumber" varchar(256) NOT NULL,
	"name" text NOT NULL,
	"email" varchar(256),
	"gender" "gender",
	"whatsappNumber" varchar(256),
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "managersOnProperties" (
	"managerId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "managersOnProperties_managerId_propertyId_pk" PRIMARY KEY("managerId","propertyId"),
	CONSTRAINT "updateref_constraint" CHECK (("managersOnProperties"."adminCreatedBy" IS NOT NULL OR "managersOnProperties"."createdBy" IS NOT NULL) AND ("managersOnProperties"."adminUpdatedBy" IS NOT NULL OR "managersOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "ownersOnProperties" (
	"ownerId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "ownersOnProperties_ownerId_propertyId_pk" PRIMARY KEY("ownerId","propertyId"),
	CONSTRAINT "updateref_constraint" CHECK (("ownersOnProperties"."adminCreatedBy" IS NOT NULL OR "ownersOnProperties"."createdBy" IS NOT NULL) AND ("ownersOnProperties"."adminUpdatedBy" IS NOT NULL OR "ownersOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bookingId" uuid NOT NULL,
	"transactionType" "transactionTypeEnum" NOT NULL,
	"amount" real NOT NULL,
	"paymentDate" timestamp NOT NULL,
	"referencePersonId" uuid,
	"paymentType" "paymentTypeEnum" NOT NULL,
	"paymentMode" "paymentModeEnum" NOT NULL,
	"bankAccountNumber" text,
	"bankName" text,
	"bankAccountHolderName" text,
	"bankIfsc" text,
	"bankNickname" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "payment_amount_positive" CHECK ("payments"."amount" > 0),
	CONSTRAINT "updateref_constraint" CHECK (("payments"."adminCreatedBy" IS NOT NULL OR "payments"."createdBy" IS NOT NULL) AND ("payments"."adminUpdatedBy" IS NOT NULL OR "payments"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"photoUrl" text NOT NULL,
	"thumbnailUrl" text,
	"altText" text,
	"caption" text,
	"isFeatured" boolean DEFAULT false,
	"isCover" boolean DEFAULT false,
	"sortOrder" integer DEFAULT 0,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "photo_sort_order_positive" CHECK ("sortOrder" >= 0),
	CONSTRAINT "updateref_constraint" CHECK (("photos"."adminCreatedBy" IS NOT NULL OR "photos"."createdBy" IS NOT NULL) AND ("photos"."adminUpdatedBy" IS NOT NULL OR "photos"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyName" text NOT NULL,
	"heading" text NOT NULL,
	"propertyCode" text NOT NULL,
	"propertyCodeName" text,
	"description" text DEFAULT '',
	"allowCallBooking" boolean DEFAULT false NOT NULL,
	"allowEnquiry" boolean DEFAULT false NOT NULL,
	"allowOnlineBooking" boolean DEFAULT false NOT NULL,
	"commissionPercentage" integer DEFAULT 0 NOT NULL,
	"securityDeposit" integer DEFAULT 0 NOT NULL,
	"weekdayPrice" integer,
	"weekdayAdultExtraGuestCharge" integer,
	"weekdayChildExtraGuestCharge" integer,
	"weekdayInfantExtraGuestCharge" integer,
	"weekdayBaseGuestCount" integer,
	"weekdayDiscount" integer,
	"weekendPrice" integer,
	"weekendAdultExtraGuestCharge" integer,
	"weekendChildExtraGuestCharge" integer,
	"weekendInfantExtraGuestCharge" integer,
	"weekendBaseGuestCount" integer,
	"weekendDiscount" integer,
	"weekendSaturdayPrice" integer,
	"weekendSaturdaySaturdayAdultExtraGuestCharge" integer,
	"weekendSaturdayChildExtraGuestCharge" integer,
	"weekendSaturdayInfantExtraGuestCharge" integer,
	"weekendSaturdayBaseGuestCount" integer,
	"weekendSaturdayDiscount" integer,
	"mondayPrice" integer,
	"mondayAdultExtraGuestCharge" integer,
	"mondayChildExtraGuestCharge" integer,
	"mondayInfantExtraGuestCharge" integer,
	"mondayBaseGuestCount" integer,
	"mondayDiscount" integer,
	"tuesdayPrice" integer,
	"tuesdayAdultExtraGuestCharge" integer,
	"tuesdayChildExtraGuestCharge" integer,
	"tuesdayInfantExtraGuestCharge" integer,
	"tuesdayBaseGuestCount" integer,
	"tuesdayDiscount" integer,
	"wednesdayPrice" integer,
	"wednesdayAdultExtraGuestCharge" integer,
	"wednesdayChildExtraGuestCharge" integer,
	"wednesdayInfantExtraGuestCharge" integer,
	"wednesdayBaseGuestCount" integer,
	"wednesdayDiscount" integer,
	"thursdayPrice" integer,
	"thursdayAdultExtraGuestCharge" integer,
	"thursdayChildExtraGuestCharge" integer,
	"thursdayInfantExtraGuestCharge" integer,
	"thursdayBaseGuestCount" integer,
	"thursdayDiscount" integer,
	"fridayPrice" integer,
	"fridayAdultExtraGuestCharge" integer,
	"fridayChildExtraGuestCharge" integer,
	"fridayInfantExtraGuestCharge" integer,
	"fridayBaseGuestCount" integer,
	"fridayDiscount" integer,
	"saturdayPrice" integer,
	"saturdayAdultExtraGuestCharge" integer,
	"saturdayChildExtraGuestCharge" integer,
	"saturdayInfantExtraGuestCharge" integer,
	"saturdayBaseGuestCount" integer,
	"saturdayDiscount" integer,
	"sundayPrice" integer,
	"sundayAdultExtraGuestCharge" integer,
	"sundayChildExtraGuestCharge" integer,
	"sundayInfantExtraGuestCharge" integer,
	"sundayBaseGuestCount" integer,
	"sundayDiscount" integer,
	"daywisePrice" boolean,
	"isDisabled" boolean,
	"bedroomCount" integer,
	"bathroomCount" integer,
	"doubleBedCount" integer,
	"singleBedCount" integer,
	"mattressCount" integer,
	"baseGuestCount" integer,
	"maxGuestCount" integer,
	"bookingType" text,
	"defaultGstPercentage" integer,
	"checkinTime" time,
	"checkoutTime" time,
	"latitude" text,
	"longitude" text,
	"mapLink" text,
	"address" text,
	"areaId" uuid,
	"cityId" uuid,
	"stateId" uuid,
	"pincode" text,
	"propertyTypeId" uuid,
	"slug" text,
	"status" boolean DEFAULT true NOT NULL,
	"showOnListing" boolean DEFAULT true NOT NULL,
	"weight" numeric(5, 2) DEFAULT '0' NOT NULL,
	"jarvisSyncPropertyId" text,
	"faqs" jsonb DEFAULT '[]'::jsonb,
	"meta" jsonb DEFAULT '{}'::jsonb,
	"homeRulesTruths" jsonb,
	"sections" jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "properties_slug_unique" UNIQUE("slug"),
	CONSTRAINT "weekday_price_positive" CHECK ("weekdayPrice" >= 0),
	CONSTRAINT "weekend_price_positive" CHECK ("weekendPrice" >= 0),
	CONSTRAINT "bedroom_count_positive" CHECK ("bedroomCount" >= 0),
	CONSTRAINT "bathroom_count_positive" CHECK ("bathroomCount" >= 0),
	CONSTRAINT "base_guest_count_positive" CHECK ("baseGuestCount" >= 0),
	CONSTRAINT "max_guest_count_positive" CHECK ("maxGuestCount" >= 0),
	CONSTRAINT "max_guest_greater_than_base" CHECK ("maxGuestCount" >= "baseGuestCount"),
	CONSTRAINT "gst_percentage_valid" CHECK ("defaultGstPercentage" >= 0 AND "defaultGstPercentage" <= 100),
	CONSTRAINT "updateref_constraint" CHECK (("properties"."adminCreatedBy" IS NOT NULL OR "properties"."createdBy" IS NOT NULL) AND ("properties"."adminUpdatedBy" IS NOT NULL OR "properties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyCancellationPlans" (
	"propertyId" uuid NOT NULL,
	"cancellationPlanId" uuid NOT NULL,
	"type" "cancellationPlanType",
	"policy" text DEFAULT '',
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "propertyCancellationPlans_propertyId_cancellationPlanId_pk" PRIMARY KEY("propertyId","cancellationPlanId"),
	CONSTRAINT "updateref_constraint" CHECK (("propertyCancellationPlans"."adminCreatedBy" IS NOT NULL OR "propertyCancellationPlans"."createdBy" IS NOT NULL) AND ("propertyCancellationPlans"."adminUpdatedBy" IS NOT NULL OR "propertyCancellationPlans"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyCoupons" (
	"propertyId" uuid NOT NULL,
	"couponId" uuid NOT NULL,
	"allowed" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "propertyCoupons_propertyId_couponId_pk" PRIMARY KEY("propertyId","couponId"),
	CONSTRAINT "updateref_constraint" CHECK (("propertyCoupons"."adminCreatedBy" IS NOT NULL OR "propertyCoupons"."createdBy" IS NOT NULL) AND ("propertyCoupons"."adminUpdatedBy" IS NOT NULL OR "propertyCoupons"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyDiscountPlans" (
	"propertyId" uuid NOT NULL,
	"discountPlanId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "propertyDiscountPlans_propertyId_discountPlanId_pk" PRIMARY KEY("propertyId","discountPlanId"),
	CONSTRAINT "updateref_constraint" CHECK (("propertyDiscountPlans"."adminCreatedBy" IS NOT NULL OR "propertyDiscountPlans"."createdBy" IS NOT NULL) AND ("propertyDiscountPlans"."adminUpdatedBy" IS NOT NULL OR "propertyDiscountPlans"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyFaqs" (
	"propertyId" uuid NOT NULL,
	"faqId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "propertyFaqs_propertyId_faqId_pk" PRIMARY KEY("propertyId","faqId"),
	CONSTRAINT "updateref_constraint" CHECK (("propertyFaqs"."adminCreatedBy" IS NOT NULL OR "propertyFaqs"."createdBy" IS NOT NULL) AND ("propertyFaqs"."adminUpdatedBy" IS NOT NULL OR "propertyFaqs"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyHouseRules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"ruleType" text NOT NULL,
	"ruleText" text NOT NULL,
	"icon" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "updateref_constraint" CHECK (("propertyHouseRules"."adminCreatedBy" IS NOT NULL OR "propertyHouseRules"."createdBy" IS NOT NULL) AND ("propertyHouseRules"."adminUpdatedBy" IS NOT NULL OR "propertyHouseRules"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "propertyPhotos" (
	"propertyId" uuid NOT NULL,
	"photoId" uuid NOT NULL,
	"key" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "propertyPhotos_propertyId_photoId_pk" PRIMARY KEY("propertyId","photoId"),
	CONSTRAINT "updateref_constraint" CHECK (("propertyPhotos"."adminCreatedBy" IS NOT NULL OR "propertyPhotos"."createdBy" IS NOT NULL) AND ("propertyPhotos"."adminUpdatedBy" IS NOT NULL OR "propertyPhotos"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "property_tags" (
	"property_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "property_tags_property_id_tag_id_pk" PRIMARY KEY("property_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "propertyTypes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ratePlans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"baseRate" integer NOT NULL,
	"weekendRate" integer,
	"seasonalRate" integer,
	"currency" text DEFAULT 'INR' NOT NULL,
	"validFrom" text,
	"validTo" text,
	"isActive" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "updateref_constraint" CHECK (("ratePlans"."adminCreatedBy" IS NOT NULL OR "ratePlans"."createdBy" IS NOT NULL) AND ("ratePlans"."adminUpdatedBy" IS NOT NULL OR "ratePlans"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"bookingId" uuid NOT NULL,
	"customerId" uuid NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"isVerified" boolean DEFAULT false NOT NULL,
	"stayDuration" integer,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "reviews_bookingId_unique" UNIQUE("bookingId"),
	CONSTRAINT "review_rating_valid" CHECK ("rating" >= 1 AND "rating" <= 5),
	CONSTRAINT "stay_duration_positive" CHECK ("stayDuration" > 0),
	CONSTRAINT "updateref_constraint" CHECK (("reviews"."adminCreatedBy" IS NOT NULL OR "reviews"."createdBy" IS NOT NULL) AND ("reviews"."adminUpdatedBy" IS NOT NULL OR "reviews"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "safetyHygiene" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"icon" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "safetyHygiene_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "safetyHygieneOnProperties" (
	"propertyId" uuid NOT NULL,
	"safetyHygieneId" uuid NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "safetyHygieneOnProperties_propertyId_safetyHygieneId_pk" PRIMARY KEY("propertyId","safetyHygieneId"),
	CONSTRAINT "updateref_constraint" CHECK (("safetyHygieneOnProperties"."adminCreatedBy" IS NOT NULL OR "safetyHygieneOnProperties"."createdBy" IS NOT NULL) AND ("safetyHygieneOnProperties"."adminUpdatedBy" IS NOT NULL OR "safetyHygieneOnProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "searchQuery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listingUserId" uuid NOT NULL,
	"areaId" uuid,
	"cityId" uuid,
	"stateId" uuid,
	"guestCount" integer,
	"budgetMin" integer,
	"budgetMax" integer,
	"totalResults" integer,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_count_positive" CHECK ("guestCount" IS NULL OR "guestCount" > 0),
	CONSTRAINT "budget_min_positive" CHECK ("budgetMin" IS NULL OR "budgetMin" >= 0),
	CONSTRAINT "budget_max_positive" CHECK ("budgetMax" IS NULL OR "budgetMax" >= 0),
	CONSTRAINT "budget_max_greater_min" CHECK ("budgetMax" IS NULL OR "budgetMin" IS NULL OR "budgetMax" >= "budgetMin"),
	CONSTRAINT "total_results_positive" CHECK ("totalResults" IS NULL OR "totalResults" >= 0)
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" text PRIMARY KEY NOT NULL,
	"value" json,
	"description" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "singlePages " (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"oldId" text,
	"oldFaqId" text,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"meta" jsonb DEFAULT '{}'::jsonb,
	"isFaqsEnabled" boolean DEFAULT false,
	"faqs" jsonb DEFAULT 'null'::jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "singlePages _oldId_unique" UNIQUE("oldId"),
	CONSTRAINT "singlePages _oldFaqId_unique" UNIQUE("oldFaqId"),
	CONSTRAINT "singlePages _slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "spaceProperties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"photoId" uuid,
	"name" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "spaceProperties_name_unique" UNIQUE("name"),
	CONSTRAINT "updateref_constraint" CHECK (("spaceProperties"."adminCreatedBy" IS NOT NULL OR "spaceProperties"."createdBy" IS NOT NULL) AND ("spaceProperties"."adminUpdatedBy" IS NOT NULL OR "spaceProperties"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "spaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "specialDates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"propertyId" uuid NOT NULL,
	"date" date NOT NULL,
	"price" integer,
	"adultExtraGuestCharge" integer,
	"childExtraGuestCharge" integer,
	"infantExtraGuestCharge" integer,
	"baseGuestCount" integer,
	"discount" integer,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "property_date_unique" UNIQUE("propertyId","date"),
	CONSTRAINT "special_date_price_positive" CHECK ("price" >= 0),
	CONSTRAINT "special_date_base_guest_positive" CHECK ("baseGuestCount" >= 0),
	CONSTRAINT "special_date_discount_valid" CHECK ("discount" >= 0 AND "discount" <= 100),
	CONSTRAINT "updateref_constraint" CHECK (("specialDates"."adminCreatedBy" IS NOT NULL OR "specialDates"."createdBy" IS NOT NULL) AND ("specialDates"."adminUpdatedBy" IS NOT NULL OR "specialDates"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "states" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"state" text NOT NULL,
	"slug" text,
	"weight" numeric(5, 2) DEFAULT '0' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "states_state_unique" UNIQUE("state"),
	CONSTRAINT "states_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "tableHistory" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"operationPerformedByAdminId" uuid,
	"operationPerformedByUserId" uuid,
	"affectedId" uuid,
	"tableName" "tableNameEnum" NOT NULL,
	"operation" "tableHistoryOperationEnum" NOT NULL,
	"data" json NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"color" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"adminCreatedBy" uuid NOT NULL,
	"adminUpdatedBy" uuid NOT NULL,
	CONSTRAINT "tags_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"firstName" text,
	"lastName" text,
	"mobileNumber" varchar(256) NOT NULL,
	"whatsappNumber" varchar(256),
	"email" varchar(256),
	"gender" "gender",
	"alternateContact" text,
	"bankAccounts" json DEFAULT '[]'::json NOT NULL,
	"addressDetails" json DEFAULT '{}'::json,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"createdBy" uuid,
	"updatedBy" uuid,
	"adminCreatedBy" uuid,
	"adminUpdatedBy" uuid,
	CONSTRAINT "unique_mobileNumber" UNIQUE("mobileNumber"),
	CONSTRAINT "unique_email" UNIQUE("email"),
	CONSTRAINT "updateref_constraint" CHECK (("users"."adminCreatedBy" IS NOT NULL OR "users"."createdBy" IS NOT NULL) AND ("users"."adminUpdatedBy" IS NOT NULL OR "users"."updatedBy" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "viewEnquiry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listingUserId" uuid NOT NULL,
	"propertyId" uuid NOT NULL,
	"eventType" "eventType" NOT NULL,
	"eventMetadata" jsonb DEFAULT '{}'::jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "whatsappLog" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contactEnquiryId" uuid NOT NULL,
	"messageBody" text NOT NULL,
	"status" "whatsappStatus" DEFAULT 'PENDING' NOT NULL,
	"sentAt" timestamp with time zone,
	"deliveredAt" timestamp with time zone,
	"failedReason" text,
	"toUserId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "activitiesOnProperties" ADD CONSTRAINT "activitiesOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activitiesOnProperties" ADD CONSTRAINT "activitiesOnProperties_activityId_activities_id_fk" FOREIGN KEY ("activityId") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "amenitiesOnProperties" ADD CONSTRAINT "amenitiesOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "amenitiesOnProperties" ADD CONSTRAINT "amenitiesOnProperties_amenityId_amenities_id_fk" FOREIGN KEY ("amenityId") REFERENCES "public"."amenities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "areas" ADD CONSTRAINT "areas_cityId_cities_id_fk" FOREIGN KEY ("cityId") REFERENCES "public"."cities"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bankDetails" ADD CONSTRAINT "bankDetails_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bankDetailsOnProperties" ADD CONSTRAINT "bankDetailsOnProperties_bankDetailId_bankDetails_id_fk" FOREIGN KEY ("bankDetailId") REFERENCES "public"."bankDetails"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bankDetailsOnProperties" ADD CONSTRAINT "bankDetailsOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blockedDates" ADD CONSTRAINT "blockedDates_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customerId_customers_id_fk" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cancellationPercentages" ADD CONSTRAINT "cancellationPercentages_cancellationPlanId_cancellationPlans_id_fk" FOREIGN KEY ("cancellationPlanId") REFERENCES "public"."cancellationPlans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cancellations" ADD CONSTRAINT "cancellations_bookingId_bookings_id_fk" FOREIGN KEY ("bookingId") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cancellations" ADD CONSTRAINT "cancellations_referencePersonId_users_id_fk" FOREIGN KEY ("referencePersonId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "caretakersOnProperties" ADD CONSTRAINT "caretakersOnProperties_caretakerId_users_id_fk" FOREIGN KEY ("caretakerId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "caretakersOnProperties" ADD CONSTRAINT "caretakersOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "carousel" ADD CONSTRAINT "carousel_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "carouselPhotos" ADD CONSTRAINT "carouselPhotos_carouselId_carousel_id_fk" FOREIGN KEY ("carouselId") REFERENCES "public"."carousel"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "carouselPhotos" ADD CONSTRAINT "carouselPhotos_photoId_photos_id_fk" FOREIGN KEY ("photoId") REFERENCES "public"."photos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cities" ADD CONSTRAINT "cities_stateId_states_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."states"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms" ADD CONSTRAINT "cms_photo_photos_id_fk" FOREIGN KEY ("photo") REFERENCES "public"."photos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collectionProperties" ADD CONSTRAINT "collectionProperties_collectionId_collections_id_fk" FOREIGN KEY ("collectionId") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collectionProperties" ADD CONSTRAINT "collectionProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contactEnquiry" ADD CONSTRAINT "contactEnquiry_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contactEnquiry" ADD CONSTRAINT "contactEnquiry_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discountPlansValues" ADD CONSTRAINT "discountPlansValues_discountPlanId_discountPlans_id_fk" FOREIGN KEY ("discountPlanId") REFERENCES "public"."discountPlans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "managersOnProperties" ADD CONSTRAINT "managersOnProperties_managerId_users_id_fk" FOREIGN KEY ("managerId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "managersOnProperties" ADD CONSTRAINT "managersOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ownersOnProperties" ADD CONSTRAINT "ownersOnProperties_ownerId_users_id_fk" FOREIGN KEY ("ownerId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ownersOnProperties" ADD CONSTRAINT "ownersOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_bookingId_bookings_id_fk" FOREIGN KEY ("bookingId") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_referencePersonId_customers_id_fk" FOREIGN KEY ("referencePersonId") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_areaId_areas_id_fk" FOREIGN KEY ("areaId") REFERENCES "public"."areas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_cityId_cities_id_fk" FOREIGN KEY ("cityId") REFERENCES "public"."cities"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_stateId_states_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."states"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_propertyTypeId_propertyTypes_id_fk" FOREIGN KEY ("propertyTypeId") REFERENCES "public"."propertyTypes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyCancellationPlans" ADD CONSTRAINT "propertyCancellationPlans_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyCancellationPlans" ADD CONSTRAINT "propertyCancellationPlans_cancellationPlanId_cancellationPlans_id_fk" FOREIGN KEY ("cancellationPlanId") REFERENCES "public"."cancellationPlans"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyCoupons" ADD CONSTRAINT "propertyCoupons_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyCoupons" ADD CONSTRAINT "propertyCoupons_couponId_coupons_id_fk" FOREIGN KEY ("couponId") REFERENCES "public"."coupons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyDiscountPlans" ADD CONSTRAINT "propertyDiscountPlans_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyDiscountPlans" ADD CONSTRAINT "propertyDiscountPlans_discountPlanId_discountPlans_id_fk" FOREIGN KEY ("discountPlanId") REFERENCES "public"."discountPlans"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyFaqs" ADD CONSTRAINT "propertyFaqs_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyFaqs" ADD CONSTRAINT "propertyFaqs_faqId_faqs_id_fk" FOREIGN KEY ("faqId") REFERENCES "public"."faqs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyHouseRules" ADD CONSTRAINT "propertyHouseRules_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyPhotos" ADD CONSTRAINT "propertyPhotos_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "propertyPhotos" ADD CONSTRAINT "propertyPhotos_photoId_photos_id_fk" FOREIGN KEY ("photoId") REFERENCES "public"."photos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_tags" ADD CONSTRAINT "property_tags_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_tags" ADD CONSTRAINT "property_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_bookingId_bookings_id_fk" FOREIGN KEY ("bookingId") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_customerId_customers_id_fk" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "safetyHygieneOnProperties" ADD CONSTRAINT "safetyHygieneOnProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "safetyHygieneOnProperties" ADD CONSTRAINT "safetyHygieneOnProperties_safetyHygieneId_safetyHygiene_id_fk" FOREIGN KEY ("safetyHygieneId") REFERENCES "public"."safetyHygiene"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_areaId_areas_id_fk" FOREIGN KEY ("areaId") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_cityId_cities_id_fk" FOREIGN KEY ("cityId") REFERENCES "public"."cities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_stateId_states_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."states"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spaceProperties" ADD CONSTRAINT "spaceProperties_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spaceProperties" ADD CONSTRAINT "spaceProperties_photoId_photos_id_fk" FOREIGN KEY ("photoId") REFERENCES "public"."photos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "specialDates" ADD CONSTRAINT "specialDates_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viewEnquiry" ADD CONSTRAINT "viewEnquiry_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viewEnquiry" ADD CONSTRAINT "viewEnquiry_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "whatsappLog" ADD CONSTRAINT "whatsappLog_contactEnquiryId_contactEnquiry_id_fk" FOREIGN KEY ("contactEnquiryId") REFERENCES "public"."contactEnquiry"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "whatsappLog" ADD CONSTRAINT "whatsappLog_toUserId_users_id_fk" FOREIGN KEY ("toUserId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blocked_dates_property_id_idx" ON "blockedDates" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "blocked_dates_blocked_date_idx" ON "blockedDates" USING btree ("blockedDate");--> statement-breakpoint
CREATE INDEX "bookings_property_id_idx" ON "bookings" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "bookings_customer_id_idx" ON "bookings" USING btree ("customerId");--> statement-breakpoint
CREATE INDEX "bookings_checkin_date_idx" ON "bookings" USING btree ("checkinDate");--> statement-breakpoint
CREATE INDEX "bookings_status_idx" ON "bookings" USING btree ("isPaid");--> statement-breakpoint
CREATE INDEX "carousel_photos_carousel_id_idx" ON "carouselPhotos" USING btree ("carouselId");--> statement-breakpoint
CREATE INDEX "carousel_photos_photo_id_idx" ON "carouselPhotos" USING btree ("photoId");--> statement-breakpoint
CREATE INDEX "contact_enquiry_listing_user_id_idx" ON "contactEnquiry" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "contact_enquiry_property_id_idx" ON "contactEnquiry" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "contact_enquiry_created_at_idx" ON "contactEnquiry" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "coupons_code_idx" ON "coupons" USING btree ("code");--> statement-breakpoint
CREATE INDEX "coupons_is_active_idx" ON "coupons" USING btree ("isActive");--> statement-breakpoint
CREATE INDEX "customers_mobile_number_idx" ON "customers" USING btree ("mobileNumber");--> statement-breakpoint
CREATE INDEX "customers_email_idx" ON "customers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "discount_plans_name_idx" ON "discountPlans" USING btree ("name");--> statement-breakpoint
CREATE INDEX "discount_plans_is_active_idx" ON "discountPlans" USING btree ("isActive");--> statement-breakpoint
CREATE INDEX "discount_plans_values_discount_plan_id_idx" ON "discountPlansValues" USING btree ("discountPlanId");--> statement-breakpoint
CREATE INDEX "discount_plans_values_min_days_idx" ON "discountPlansValues" USING btree ("minDays");--> statement-breakpoint
CREATE INDEX "enquiries_email_idx" ON "enquiries" USING btree ("email");--> statement-breakpoint
CREATE INDEX "enquiries_phone_idx" ON "enquiries" USING btree ("phoneNumber");--> statement-breakpoint
CREATE INDEX "enquiries_type_idx" ON "enquiries" USING btree ("enquiryType");--> statement-breakpoint
CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX "enquiries_property_id_idx" ON "enquiries" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "enquiries_created_at_idx" ON "enquiries" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "extra_plans_name_idx" ON "extraPlans" USING btree ("name");--> statement-breakpoint
CREATE INDEX "extra_plans_is_active_idx" ON "extraPlans" USING btree ("isActive");--> statement-breakpoint
CREATE INDEX "listing_users_mobile_number_idx" ON "listingUsers" USING btree ("mobileNumber");--> statement-breakpoint
CREATE INDEX "listing_users_email_idx" ON "listingUsers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "payments_booking_id_idx" ON "payments" USING btree ("bookingId");--> statement-breakpoint
CREATE INDEX "payments_payment_date_idx" ON "payments" USING btree ("paymentDate");--> statement-breakpoint
CREATE INDEX "property_photos_is_featured_idx" ON "photos" USING btree ("isFeatured");--> statement-breakpoint
CREATE INDEX "property_photos_sort_order_idx" ON "photos" USING btree ("sortOrder");--> statement-breakpoint
CREATE INDEX "properties_property_code_idx" ON "properties" USING btree ("propertyCode");--> statement-breakpoint
CREATE INDEX "properties_slug_idx" ON "properties" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "properties_area_id_idx" ON "properties" USING btree ("areaId");--> statement-breakpoint
CREATE INDEX "properties_city_id_idx" ON "properties" USING btree ("cityId");--> statement-breakpoint
CREATE INDEX "properties_state_id_idx" ON "properties" USING btree ("stateId");--> statement-breakpoint
CREATE INDEX "properties_showOnInstafarms_idx" ON "properties" USING btree ("status");--> statement-breakpoint
CREATE INDEX "property_photos_property_id_idx" ON "propertyPhotos" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "rate_plans_name_idx" ON "ratePlans" USING btree ("name");--> statement-breakpoint
CREATE INDEX "rate_plans_is_active_idx" ON "ratePlans" USING btree ("isActive");--> statement-breakpoint
CREATE INDEX "reviews_property_id_idx" ON "reviews" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "reviews_customer_id_idx" ON "reviews" USING btree ("customerId");--> statement-breakpoint
CREATE INDEX "reviews_rating_idx" ON "reviews" USING btree ("rating");--> statement-breakpoint
CREATE INDEX "search_query_listing_user_id_idx" ON "searchQuery" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "search_query_area_id_idx" ON "searchQuery" USING btree ("areaId");--> statement-breakpoint
CREATE INDEX "search_query_city_id_idx" ON "searchQuery" USING btree ("cityId");--> statement-breakpoint
CREATE INDEX "search_query_state_id_idx" ON "searchQuery" USING btree ("stateId");--> statement-breakpoint
CREATE INDEX "search_query_created_at_idx" ON "searchQuery" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "space_properties_property_id_idx" ON "spaceProperties" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "special_dates_property_id_idx" ON "specialDates" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "special_dates_date_idx" ON "specialDates" USING btree ("date");--> statement-breakpoint
CREATE INDEX "operationPerformedByAdminId" ON "tableHistory" USING btree ("operationPerformedByAdminId");--> statement-breakpoint
CREATE INDEX "operationPerformedByUserId" ON "tableHistory" USING btree ("operationPerformedByUserId");--> statement-breakpoint
CREATE INDEX "affectedId_idx" ON "tableHistory" USING btree ("affectedId");--> statement-breakpoint
CREATE INDEX "tableName_idx" ON "tableHistory" USING btree ("tableName");--> statement-breakpoint
CREATE INDEX "operation_idx" ON "tableHistory" USING btree ("operation");--> statement-breakpoint
CREATE INDEX "users_mobile_number_idx" ON "users" USING btree ("mobileNumber");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "view_enquiry_listing_user_id_idx" ON "viewEnquiry" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "view_enquiry_property_id_idx" ON "viewEnquiry" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "view_enquiry_event_type_idx" ON "viewEnquiry" USING btree ("eventType");--> statement-breakpoint
CREATE INDEX "view_enquiry_created_at_idx" ON "viewEnquiry" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "whatsapp_log_contact_enquiry_id_idx" ON "whatsappLog" USING btree ("contactEnquiryId");--> statement-breakpoint
CREATE INDEX "whatsapp_log_status_idx" ON "whatsappLog" USING btree ("status");--> statement-breakpoint
CREATE INDEX "whatsapp_log_to_user_id_idx" ON "whatsappLog" USING btree ("toUserId");--> statement-breakpoint
CREATE INDEX "whatsapp_log_created_at_idx" ON "whatsappLog" USING btree ("createdAt");--> statement-breakpoint
CREATE VIEW "public"."areaDetailView" AS (select "areas"."id", "areas"."area", "areas"."weight", "areas"."featured", "areas"."slug", "cities"."stateId", "areas"."cityId", "areas"."createdAt", "areas"."updatedAt", "areas"."adminCreatedBy", "areas"."adminUpdatedBy", "states"."state", "states"."slug" as "stateSlug", "cities"."city", "cities"."slug" as "citySlug", "areas"."faqs", "areas"."meta", "areas"."areaInfo" from "areas" left join "cities" on "areas"."cityId" = "cities"."id" left join "states" on "cities"."stateId" = "states"."id");--> statement-breakpoint
CREATE VIEW "public"."propertyDetailView" AS (select "properties"."id", "properties"."propertyName", "properties"."heading", "properties"."propertyCode", "properties"."propertyCodeName", "properties"."description", "properties"."homeRulesTruths", "properties"."allowCallBooking", "properties"."allowEnquiry", "properties"."allowOnlineBooking", "properties"."commissionPercentage", "properties"."securityDeposit", "properties"."weekdayPrice", "properties"."weekendPrice", "properties"."bedroomCount", "properties"."bathroomCount", "properties"."baseGuestCount", "properties"."maxGuestCount", "properties"."address", "properties"."areaId", "properties"."cityId", "areas"."slug" as "areaSlug", "cities"."slug" as "citySlug", "cities"."stateId", "properties"."pincode", "properties"."propertyTypeId", "properties"."slug", "properties"."status", "properties"."showOnListing", "properties"."weight", "properties"."createdAt", "properties"."updatedAt", "properties"."createdBy", "properties"."updatedBy", "properties"."adminCreatedBy", "properties"."adminUpdatedBy", "properties"."latitude", "properties"."longitude", "properties"."checkinTime", "properties"."checkoutTime", "properties"."doubleBedCount", "properties"."singleBedCount", "properties"."mattressCount", "properties"."jarvisSyncPropertyId", "properties"."defaultGstPercentage", "properties"."daywisePrice", "properties"."weekdayAdultExtraGuestCharge", "properties"."weekdayChildExtraGuestCharge", "properties"."weekdayInfantExtraGuestCharge", "properties"."weekdayBaseGuestCount", "properties"."weekdayDiscount", "properties"."weekendAdultExtraGuestCharge", "properties"."weekendChildExtraGuestCharge", "properties"."weekendInfantExtraGuestCharge", "properties"."weekendBaseGuestCount", "properties"."weekendDiscount", "properties"."weekendSaturdayPrice", "properties"."weekendSaturdaySaturdayAdultExtraGuestCharge", "properties"."weekendSaturdayChildExtraGuestCharge", "properties"."weekendSaturdayInfantExtraGuestCharge", "properties"."weekendSaturdayBaseGuestCount", "properties"."weekendSaturdayDiscount", "properties"."mondayPrice", "properties"."tuesdayPrice", "properties"."wednesdayPrice", "properties"."thursdayPrice", "properties"."fridayPrice", "properties"."saturdayPrice", "properties"."sundayPrice", "properties"."mondayAdultExtraGuestCharge", "properties"."mondayChildExtraGuestCharge", "properties"."mondayInfantExtraGuestCharge", "properties"."mondayBaseGuestCount", "properties"."mondayDiscount", "properties"."tuesdayAdultExtraGuestCharge", "properties"."tuesdayChildExtraGuestCharge", "properties"."tuesdayInfantExtraGuestCharge", "properties"."tuesdayBaseGuestCount", "properties"."tuesdayDiscount", "properties"."wednesdayAdultExtraGuestCharge", "properties"."wednesdayChildExtraGuestCharge", "properties"."wednesdayInfantExtraGuestCharge", "properties"."wednesdayBaseGuestCount", "properties"."wednesdayDiscount", "properties"."thursdayAdultExtraGuestCharge", "properties"."thursdayChildExtraGuestCharge", "properties"."thursdayInfantExtraGuestCharge", "properties"."thursdayBaseGuestCount", "properties"."thursdayDiscount", "properties"."fridayAdultExtraGuestCharge", "properties"."fridayChildExtraGuestCharge", "properties"."fridayInfantExtraGuestCharge", "properties"."fridayBaseGuestCount", "properties"."fridayDiscount", "properties"."saturdayAdultExtraGuestCharge", "properties"."saturdayChildExtraGuestCharge", "properties"."saturdayInfantExtraGuestCharge", "properties"."saturdayBaseGuestCount", "properties"."saturdayDiscount", "properties"."sundayAdultExtraGuestCharge", "properties"."sundayChildExtraGuestCharge", "properties"."sundayInfantExtraGuestCharge", "properties"."sundayBaseGuestCount", "properties"."sundayDiscount", "states"."state", "cities"."city", "areas"."area", "propertyTypes"."name", 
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
          ) as "specialDates", 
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
         as "spaces", 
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
         as "amenities", 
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
         as "activities", 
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
         as "safetyHygiene", "properties"."faqs", 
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
         as "gallery", 
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "managersOnProperties" mop ON u.id = mop."managerId"
          WHERE mop."propertyId" = properties.id LIMIT 1)
         as "manager", 
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "caretakersOnProperties" cop ON u.id = cop."caretakerId"
          WHERE cop."propertyId" = properties.id LIMIT 1)
         as "caretaker", 
          (SELECT json_build_object(
            'id', u.id,
            'name', CONCAT(u."firstName", ' ', COALESCE(u."lastName", '')),
            'email', u.email,
            'phone', u."mobileNumber"
          ) FROM users u
          JOIN "ownersOnProperties" oop ON u.id = oop."ownerId"
          WHERE oop."propertyId" = properties.id LIMIT 1)
         as "owner", "properties"."sections", 
        COALESCE(
          (SELECT json_agg(bd."blockedDate")
            FROM "blockedDates" bd
            WHERE bd."propertyId" = properties.id
          ),
          '[]'
        )
       as "bookedDates", 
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
         as "discountPlan", 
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
         as "shortTermCancellationPlan", 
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
         as "longTermCancellationPlan" from "properties" left join "areas" on "properties"."areaId" = "areas"."id" left join "cities" on "areas"."cityId" = "cities"."id" left join "states" on "cities"."stateId" = "states"."id" left join "propertyTypes" on "properties"."propertyTypeId" = "propertyTypes"."id" left join "specialDates" on "properties"."id" = "specialDates"."propertyId");