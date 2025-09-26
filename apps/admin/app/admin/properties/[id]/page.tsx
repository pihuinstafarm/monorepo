import ClipboardPasteIcon from "@/components/ClipboardPasteIcon";
import { _Area, _City, ServerPageProps } from "@/utils/types";
import { db } from "@repo/db/db";
import { and, eq, gte, sql } from "@repo/db/drizzle-orm";
import {
  _areaFields,
  _cityFields,
  activityFields,
  amenityFields,
  propertyFields,
  propertyTypeFields,
  safetyHygieneFields,
  specialDateFields,
  stateFields,
  userFields,
} from "@repo/db/fields";
import {
  activities,
  activitiesOnProperties,
  amenities,
  amenitiesOnProperties,
  areas,
  cancellationPlans,
  caretakersOnProperties,
  cities,
  discountPlans,
  managersOnProperties,
  ownersOnProperties,
  photos,
  properties,
  propertyCancellationPlans,
  propertyDiscountPlans,
  propertyPhotos,
  propertyTypes,
  safetyHygiene,
  specialDates,
  states,
  users
} from "@repo/db/schema";
import { Breadcrumb, BreadcrumbItem, Card } from "flowbite-react";
import { DateTime } from "luxon";
import PropertyEditor from "./PropertyEditor";

export default async function Page({ params }: ServerPageProps) {
  const { id } = await params;

  let idString = "";
  if (id === undefined) {
    idString = "";
  } else if (typeof id === "string") {
    idString = id;
  } else {
    idString = id[0];
  }

  const data = await db
    .select(propertyFields)
    .from(properties)
    .leftJoin(areas, eq(properties.areaId, areas.id))
    .leftJoin(cities, eq(properties.cityId, cities.id))
    .leftJoin(states, eq(properties.stateId, states.id))
    .where(eq(properties.id, idString));

  const startOfDay = DateTime.now().minus({ days: 2 }).toSQLDate();
  const specialDatesData = await db
    .select(specialDateFields)
    .from(specialDates)
    .where(
      and(
        eq(specialDates.propertyId, idString),
        gte(specialDates.date, startOfDay),
      ),
    )
    .orderBy(specialDates.date)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const propertyTypesData = await db
    .select(propertyTypeFields)
    .from(propertyTypes)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  let areaData: _Area[] = [];
  if (data[0].city) {
    areaData = await db
      .select(_areaFields)
      .from(areas)
      .where(eq(areas.cityId, data[0].city.id))
      .catch((err) => {
        console.log("DB Error: ", err);
        return [];
      });
  }

  let cityData: _City[] = [];
  if (data[0].state) {
    cityData = await db
      .select(_cityFields)
      .from(cities)
      .where(eq(cities.stateId, data[0].state.id))
      .catch((err) => {
        console.log("DB Error: ", err);
        return [];
      });
  }

  const stateData = await db
    .select(stateFields)
    .from(states)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  if (data.length === 0) {
    throw new Error("Not Found");
  }

  const amenityData = await db
    .select(amenityFields)
    .from(amenities)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const activityData = await db
    .select(activityFields)
    .from(activities)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const safetyHygieneData = await db
    .select(safetyHygieneFields)
    .from(safetyHygiene)
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const existingOwners = await db
    .select({
      users: userFields,
      ownersOnProperties: {
        ownerId: ownersOnProperties.ownerId,
        propertyId: ownersOnProperties.propertyId,
      }
    })
    .from(ownersOnProperties)
    .innerJoin(users, eq(ownersOnProperties.ownerId, users.id))
    .where(eq(ownersOnProperties.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    });

  const existingManagers = await db
    .select({
      users: userFields,
      managersOnProperties: {
        propertyId: managersOnProperties.propertyId,
        managerId: managersOnProperties.managerId,
      }
    })
    .from(managersOnProperties)
    .innerJoin(users, eq(managersOnProperties.managerId, users.id))
    .where(eq(managersOnProperties.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    });

  const existingCaretakers = await db
    .select({
      users: userFields,
      caretakersOnProperties: {
        caretakerId: caretakersOnProperties.caretakerId,
        propertyId: caretakersOnProperties.propertyId,
      },
    })
    .from(caretakersOnProperties)
    .innerJoin(users, eq(caretakersOnProperties.caretakerId, users.id))
    .where(eq(caretakersOnProperties.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    });


  const discountPlansData = await db
    .select({
      id: discountPlans.id,
      name: discountPlans.name,
      isActive: discountPlans.isActive,
      createdAt: discountPlans.createdAt,
      updatedAt: discountPlans.updatedAt
    })
    .from(discountPlans)
    .innerJoin(propertyDiscountPlans, eq(discountPlans.id, propertyDiscountPlans.discountPlanId))
    .where(eq(propertyDiscountPlans.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const cancellationPlansData = await db
    .select({
      id: cancellationPlans.id,
      name: cancellationPlans.name,
      isActive: cancellationPlans.isActive,
      createdAt: cancellationPlans.createdAt,
      updatedAt: cancellationPlans.updatedAt
    })
    .from(cancellationPlans)
    .innerJoin(propertyCancellationPlans, eq(cancellationPlans.id, propertyCancellationPlans.cancellationPlanId))
    .where(eq(propertyCancellationPlans.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      throw new Error("Database Error");
    });

  const galleryData = await db
    .select({
      id: photos.id,
      photoUrl: photos.photoUrl,      // Instafarm watermarked (display)
      rawUrl: photos.rawUrl,          // Original
      listingUrl: photos.listingUrl,  // Listing watermarked
      altText: photos.altText,
      caption: photos.caption,
      fileName: photos.caption,
      isFeatured: photos.isFeatured,
      isCover: photos.isCover,
      sortOrder: photos.sortOrder,
      key: propertyPhotos.key,
      firebasePath: photos.photoUrl,
      rawFirebasePath: photos.rawUrl,
      listingFirebasePath: photos.listingUrl,
      hasWatermark: sql<boolean>`CASE WHEN ${photos.listingUrl} IS NOT NULL AND ${photos.listingUrl} != ${photos.rawUrl} THEN true ELSE false END`,
      createdAt: photos.createdAt,
      updatedAt: photos.updatedAt,
      adminCreatedBy: photos.adminCreatedBy,
      adminUpdatedBy: photos.adminUpdatedBy,
    })
    .from(propertyPhotos)
    .innerJoin(photos, eq(propertyPhotos.photoId, photos.id))
    .where(eq(propertyPhotos.propertyId, idString))
    .orderBy(photos.sortOrder)
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    }) as Array<{
      id: string;
      photoUrl: string;
      rawUrl: string | null;
      listingUrl: string | null;
      altText: string | null;
      caption: string | null;
      fileName: string | null;
      isFeatured: boolean | null;
      isCover: boolean | null;
      sortOrder: number | null;
      key: string;
      firebasePath: string;
      rawFirebasePath: string | null;
      listingFirebasePath: string | null;
      hasWatermark: boolean;
      createdAt: string;
      updatedAt: string;
      adminCreatedBy: string | null;
      adminUpdatedBy: string | null;
    }>;

  const ownersData = existingOwners.map(item => item.users);
  const managersData = existingManagers.map(item => item.users);
  const caretakersData = existingCaretakers.map(item => item.users);

  const existingAmenities = await db
    .select({
      amenities: amenityFields,
      amenitiesOnProperties: {
        propertyId: amenitiesOnProperties.propertyId,
        amenityId: amenitiesOnProperties.amenityId,
      }
    })
    .from(amenitiesOnProperties)
    .innerJoin(amenities, eq(amenitiesOnProperties.amenityId, amenities.id))
    .where(eq(amenitiesOnProperties.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    });

  const existingActivities = await db
    .select({
      activities: activityFields,
      activitiesOnProperties: {
        propertyId: activitiesOnProperties.propertyId,
        activityId: activitiesOnProperties.activityId,
      }
    })
    .from(activitiesOnProperties)
    .innerJoin(activities, eq(activitiesOnProperties.activityId, activities.id))
    .where(eq(activitiesOnProperties.propertyId, idString))
    .catch((err) => {
      console.log("DB Error: ", err);
      return [];
    });

  // Transform the data
  const amenitiesData = existingAmenities.map(item => item.amenities);
  const activitiesData = existingActivities.map(item => item.activities);

  return (
    <div className="flex w-full flex-col">
      <Card className="w-full bg-white">
        <div className="flex flex-col gap-2">
          <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            Properties
          </h5>

          <Breadcrumb className="bg-white pb-3 dark:bg-gray-800">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem href="/admin">Admin</BreadcrumbItem>
            <BreadcrumbItem href="/admin/properties">Properties</BreadcrumbItem>
            <BreadcrumbItem href="#">Edit</BreadcrumbItem>
          </Breadcrumb>
        </div>

        <div className="mx-auto flex w-full flex-col gap-5 overflow-visible rounded-xl bg-slate-50 p-5 dark:bg-gray-900">
          <h3 className="flex gap-4 text-lg font-bold tracking-tight">
            Edit Property : {data[0].id}{" "}
            <ClipboardPasteIcon text={data[0].id} />
          </h3>
          <PropertyEditor
            data={data[0]}
            specialDatesData={specialDatesData}
            propertyTypes={propertyTypesData}
            areaData={areaData}
            cityData={cityData}
            stateData={stateData}
            amenityData={amenityData}
            activityData={activityData}
            safetyHygieneData={safetyHygieneData}
            ownersData={ownersData}
            managersData={managersData}
            caretakersData={caretakersData}
            discountPlansData={discountPlansData}
            cancellationPlansData={cancellationPlansData}
            existingAmenities={amenitiesData}
            existingActivities={activitiesData}
            galleryData={galleryData}
          />
        </div>
      </Card>
    </div>
  )
}