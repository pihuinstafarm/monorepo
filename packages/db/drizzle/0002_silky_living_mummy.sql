CREATE TYPE "public"."eventType" AS ENUM('VIEW_PROPERTY', 'LIKE', 'SHARE', 'CONTACT_CLICK');--> statement-breakpoint
CREATE TYPE "public"."gatheringType" AS ENUM('Friends', 'Wedding', 'Corporate', 'Family');--> statement-breakpoint
CREATE TYPE "public"."whatsappStatus" AS ENUM('PENDING', 'SENT', 'DELIVERED', 'FAILED');--> statement-breakpoint
ALTER TYPE "public"."tableNameEnum" ADD VALUE 'listingUsers' BEFORE 'propertyTypes';--> statement-breakpoint
ALTER TYPE "public"."tableNameEnum" ADD VALUE 'contactEnquiry' BEFORE 'propertyTypes';--> statement-breakpoint
ALTER TYPE "public"."tableNameEnum" ADD VALUE 'viewEnquiry' BEFORE 'propertyTypes';--> statement-breakpoint
ALTER TYPE "public"."tableNameEnum" ADD VALUE 'searchQuery' BEFORE 'propertyTypes';--> statement-breakpoint
ALTER TYPE "public"."tableNameEnum" ADD VALUE 'whatsappLog' BEFORE 'propertyTypes';--> statement-breakpoint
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
DROP VIEW "public"."propertyDetailView";--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "showOnListing" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "instafarmWatermarkUrl" text;--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "listingWatermarkUrl" text;--> statement-breakpoint
ALTER TABLE "contactEnquiry" ADD CONSTRAINT "contactEnquiry_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contactEnquiry" ADD CONSTRAINT "contactEnquiry_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_areaId_areas_id_fk" FOREIGN KEY ("areaId") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_cityId_cities_id_fk" FOREIGN KEY ("cityId") REFERENCES "public"."cities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "searchQuery" ADD CONSTRAINT "searchQuery_stateId_states_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."states"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viewEnquiry" ADD CONSTRAINT "viewEnquiry_listingUserId_listingUsers_id_fk" FOREIGN KEY ("listingUserId") REFERENCES "public"."listingUsers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "viewEnquiry" ADD CONSTRAINT "viewEnquiry_propertyId_properties_id_fk" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "whatsappLog" ADD CONSTRAINT "whatsappLog_contactEnquiryId_contactEnquiry_id_fk" FOREIGN KEY ("contactEnquiryId") REFERENCES "public"."contactEnquiry"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "whatsappLog" ADD CONSTRAINT "whatsappLog_toUserId_users_id_fk" FOREIGN KEY ("toUserId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_enquiry_listing_user_id_idx" ON "contactEnquiry" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "contact_enquiry_property_id_idx" ON "contactEnquiry" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "contact_enquiry_created_at_idx" ON "contactEnquiry" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "listing_users_mobile_number_idx" ON "listingUsers" USING btree ("mobileNumber");--> statement-breakpoint
CREATE INDEX "listing_users_email_idx" ON "listingUsers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "search_query_listing_user_id_idx" ON "searchQuery" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "search_query_area_id_idx" ON "searchQuery" USING btree ("areaId");--> statement-breakpoint
CREATE INDEX "search_query_city_id_idx" ON "searchQuery" USING btree ("cityId");--> statement-breakpoint
CREATE INDEX "search_query_state_id_idx" ON "searchQuery" USING btree ("stateId");--> statement-breakpoint
CREATE INDEX "search_query_created_at_idx" ON "searchQuery" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "view_enquiry_listing_user_id_idx" ON "viewEnquiry" USING btree ("listingUserId");--> statement-breakpoint
CREATE INDEX "view_enquiry_property_id_idx" ON "viewEnquiry" USING btree ("propertyId");--> statement-breakpoint
CREATE INDEX "view_enquiry_event_type_idx" ON "viewEnquiry" USING btree ("eventType");--> statement-breakpoint
CREATE INDEX "view_enquiry_created_at_idx" ON "viewEnquiry" USING btree ("createdAt");--> statement-breakpoint
CREATE INDEX "whatsapp_log_contact_enquiry_id_idx" ON "whatsappLog" USING btree ("contactEnquiryId");--> statement-breakpoint
CREATE INDEX "whatsapp_log_status_idx" ON "whatsappLog" USING btree ("status");--> statement-breakpoint
CREATE INDEX "whatsapp_log_to_user_id_idx" ON "whatsappLog" USING btree ("toUserId");--> statement-breakpoint
CREATE INDEX "whatsapp_log_created_at_idx" ON "whatsappLog" USING btree ("createdAt");--> statement-breakpoint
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