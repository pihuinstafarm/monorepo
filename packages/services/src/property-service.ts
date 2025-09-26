import { db } from "@repo/db/db";
import {
  and,
  desc,
  eq,
  gte,
  inArray,
  lte,
  or,
  sql
} from "@repo/db/drizzle-orm";
import * as s from "@repo/db/schema";
import type {
  _PropertyData,
  BankDetail,
  BlockedDate,
  DateInfo,
  PropertyDataWithRole,
  SpecialDateData,
  UserData,
  UserRole
} from "@repo/jarvis-types";

import {
  _bankFields,
  blockedDateFields,
  propertyFields,
  propertyTypeFields,
  specialDateFields,
  userFields
} from "@repo/db/fields";
import { DateState } from "@repo/jarvis-types";
import { DateTime } from "luxon";
import { v4 as randomUUID } from "uuid";
import BookingService from "./booking-service.ts";

export interface CreatePropertyInput {
  propertyName: string;
  heading: string;
  propertyCode: string;
  propertyCodeName?: string;
  allowCallBooking?: boolean;
  allowEnquiry?: boolean;
  allowOnlineBooking?: boolean;
  commissionPercentage?: number;
  securityDeposit?: number;

  // Weekday pricing
  weekdayPrice?: number;
  weekdayAdultExtraGuestCharge?: number;
  weekdayChildExtraGuestCharge?: number;
  weekdayInfantExtraGuestCharge?: number;
  weekdayBaseGuestCount?: number;
  weekdayDiscount?: number;

  // Weekend pricing
  weekendPrice?: number;
  weekendAdultExtraGuestCharge?: number;
  weekendChildExtraGuestCharge?: number;
  weekendInfantExtraGuestCharge?: number;
  weekendBaseGuestCount?: number;
  weekendDiscount?: number;

  // Day-wise pricing
  daywisePrice?: boolean;
  mondayPrice?: number;
  mondayAdultExtraGuestCharge?: number;
  mondayChildExtraGuestCharge?: number;
  mondayInfantExtraGuestCharge?: number;
  mondayBaseGuestCount?: number;
  mondayDiscount?: number;

  tuesdayPrice?: number;
  tuesdayAdultExtraGuestCharge?: number;
  tuesdayChildExtraGuestCharge?: number;
  tuesdayInfantExtraGuestCharge?: number;
  tuesdayBaseGuestCount?: number;
  tuesdayDiscount?: number;

  wednesdayPrice?: number;
  wednesdayAdultExtraGuestCharge?: number;
  wednesdayChildExtraGuestCharge?: number;
  wednesdayInfantExtraGuestCharge?: number;
  wednesdayBaseGuestCount?: number;
  wednesdayDiscount?: number;

  thursdayPrice?: number;
  thursdayAdultExtraGuestCharge?: number;
  thursdayChildExtraGuestCharge?: number;
  thursdayInfantExtraGuestCharge?: number;
  thursdayBaseGuestCount?: number;
  thursdayDiscount?: number;

  fridayPrice?: number;
  fridayAdultExtraGuestCharge?: number;
  fridayChildExtraGuestCharge?: number;
  fridayInfantExtraGuestCharge?: number;
  fridayBaseGuestCount?: number;
  fridayDiscount?: number;

  saturdayPrice?: number;
  saturdayAdultExtraGuestCharge?: number;
  saturdayChildExtraGuestCharge?: number;
  saturdayInfantExtraGuestCharge?: number;
  saturdayBaseGuestCount?: number;
  saturdayDiscount?: number;

  sundayPrice?: number;
  sundayAdultExtraGuestCharge?: number;
  sundayChildExtraGuestCharge?: number;
  sundayInfantExtraGuestCharge?: number;
  sundayBaseGuestCount?: number;
  sundayDiscount?: number;

  // Property details
  bedroomCount?: number;
  bathroomCount?: number;
  doubleBedCount?: number;
  singleBedCount?: number;
  mattressCount?: number;
  baseGuestCount?: number;
  maxGuestCount?: number;
  bookingType?: string;
  defaultGstPercentage?: number;
  checkinTime?: string;
  checkoutTime?: string;

  // Location
  latitude?: string;
  longitude?: string;
  mapLink?: string;
  address?: string;
  areaId?: string;
  cityId?: string;
  stateId?: string;
  pincode?: string;
  propertyTypeId?: string;
  slug?: string;
  showOnInstafarms?: boolean;
  weight?: number;
  isDisabled?: boolean;

  // External sync
  jarvisSyncPropertyId?: string;

  faqs?: any[];
  meta?: Record<string, any>;

  // Relationships
  amenities?: Array<{ id: string }>;
  activities?: Array<{ id: string }>;
  safetyHygiene?: Array<{ id: string }>;
  sections?: Array<{ sectionType: string; content: string }>;

  specialDates?: Array<{
    id?: string;
    date: string;
    price?: number;
    adultExtraGuestCharge?: number;
    childExtraGuestCharge?: number;
    infantExtraGuestCharge?: number;
    baseGuestCount?: number;
    discount?: number;
  }>;

  owner?: { id: string };
  manager?: { id: string };
  caretaker?: { id: string };

  discountPlan?: { id: string };
  shortTermCancellationPlan?: { id: string };
  longTermCancellationPlan?: { id: string };

  spaces?: Array<{
    id: string;
    name: string;
    photo: string;
    title: string;
    description: string;
  }>;

  // Updated gallery interface to match schema
  gallery?: Array<{
    id?: string;
    photoUrl: string;      // Main image URL (instafarm watermarked if watermark enabled)
    rawUrl?: string;       // Original image URL (always non-watermarked)
    listingUrl?: string;   // Listing watermarked image URL
    altText?: string;
    caption?: string;
    isFeatured?: boolean;
    isCover?: boolean;
    sortOrder?: number;
    key: string;          // Gallery category (outdoors, indoors, etc.)
    hasWatermark?: boolean;
  }>;

  bookedDates?: string[];
}

export interface UpdatePropertyInput extends Partial<CreatePropertyInput> { }

export interface PropertySearchInput {
  location?: string;
  startdate?: string;
  enddate?: string;
  GuestCount?: number;
  attributes?: string;
}

export interface PropertyPaginationInput {
  LastDocument?: any;
  fetchAgain?: boolean;
  moveTo?: any;
  orderBy?: string;
  pageNumber?: number;
  perPage?: number;
  searchBy?: string;
  searchKey?: string;
  totalPages?: number;
  sortorder?: "asc" | "desc";
}

export class PropertyService {
  /**
   * Get all properties
   */
  static async getAllProperties() {
    const result = await db
      .select()
      .from(s.propertyDetailView)
      .orderBy(desc(s.propertyDetailView.weight));
    return result;
  }

  /**
   * Get property by ID
   */
  static async getPropertyById(id: string) {
    console.log("Entry getPropertyById with ID:", id);
    const [property] = await db
      .select()
      .from(s.propertyDetailView)
      .where(eq(s.propertyDetailView.id, id))
      .limit(1);
    return property || null;
  }

  /**
   * Check if property code exists
   */
  static async checkPropertyCodeExists(propertyCode: string): Promise<boolean> {
    const [existing] = await db
      .select({ id: s.properties.id })
      .from(s.properties)
      .where(eq(s.properties.propertyCode, propertyCode))
      .limit(1);
    return !!existing;
  }

  /**
   * Handle gallery creation/update with 3 image versions
   */
  private static async handleGallery(
    propertyId: string,
    gallery: CreatePropertyInput['gallery'],
    userId: string,
    isUpdate: boolean = false,
    isAdmin: boolean = false
  ) {
    if (!gallery || gallery.length === 0) {
      return;
    }

    console.log(`Processing ${gallery.length} gallery items for property ${propertyId}`);

    // If updating, remove existing gallery items
    if (isUpdate) {
      // Get existing photo IDs to delete
      const existingPhotos = await db
        .select({ photoId: s.propertyPhotos.photoId })
        .from(s.propertyPhotos)
        .where(eq(s.propertyPhotos.propertyId, propertyId));

      if (existingPhotos.length > 0) {
        const photoIds = existingPhotos.map(p => p.photoId);

        // Delete property photo relationships
        if (isAdmin) {
          await db.deleteAsAdmin(
            userId,
            s.propertyPhotos,
            eq(s.propertyPhotos.propertyId, propertyId)
          );
        } else {
          await db.deleteAsUser(
            userId,
            s.propertyPhotos,
            eq(s.propertyPhotos.propertyId, propertyId)
          );
        }

        // Delete photos
        if (isAdmin) {
          await db.deleteAsAdmin(
            userId,
            s.photos,
            inArray(s.photos.id, photoIds)
          );
        } else {
          await db.deleteAsUser(
            userId,
            s.photos,
            inArray(s.photos.id, photoIds)
          );
        }
      }
    }

    // Create new photos with 3 URLs
    const photoData = gallery.map((item) => ({
      photoUrl: item.photoUrl,                           // Instafarm watermarked (display)
      rawUrl: item.rawUrl || item.photoUrl,              // Original
      listingUrl: item.listingUrl || item.photoUrl,      // Listing watermarked
      altText: item.altText || null,
      caption: item.caption || null,
      isFeatured: item.isFeatured || false,
      isCover: item.isCover || false,
      sortOrder: item.sortOrder || 0,
    }));

    console.log('Creating photos with data:', photoData);

    const createdPhotos = isAdmin
      ? await db.insertAsAdmin(userId, s.photos, photoData)
      : await db.insertAsUser(userId, s.photos, photoData);

    if (!createdPhotos || createdPhotos.length === 0) {
      throw new Error("Failed to create photos");
    }

    console.log(`Created ${createdPhotos.length} photos`);

    // Create property photo relationships
    const propertyPhotoData = gallery.map((item, index) => ({
      propertyId,
      photoId: createdPhotos[index]!.id,
      key: item.key,
    }));

    console.log('Creating property photo relationships:', propertyPhotoData);

    const createdRelationships = isAdmin
      ? await db.insertAsAdmin(userId, s.propertyPhotos, propertyPhotoData)
      : await db.insertAsUser(userId, s.propertyPhotos, propertyPhotoData);

    if (!createdRelationships || createdRelationships.length === 0) {
      throw new Error("Failed to create property photo relationships");
    }

    console.log(`Created ${createdRelationships.length} property photo relationships`);
  }

  /**
   * Create a new property with all relationships
   */
  static async createProperty(input: CreatePropertyInput, userId: string, isAdmin: boolean = false) {
    const {
      amenities,
      activities,
      safetyHygiene,
      specialDates,
      owner,
      manager,
      caretaker,
      discountPlan,
      shortTermCancellationPlan,
      longTermCancellationPlan,
      gallery,
      bookedDates,
      spaces,
      ...propertyData
    } = input;

    console.log('Creating property with gallery:', gallery?.length || 0, 'items');

    // Create the property
    const result = isAdmin
      ? await db.insertAsAdmin(userId, s.properties, propertyData)
      : await db.insertAsUser(userId, s.properties, propertyData);

    if (!result.length) {
      throw new Error("Failed to create property");
    }

    const propertyId = result[0]!.id;
    console.log('Created property with ID:', propertyId);

    // Handle gallery FIRST
    if (gallery && gallery.length > 0) {
      try {
        await this.handleGallery(propertyId, gallery, userId, false, isAdmin);
      } catch (error) {
        console.error('Gallery creation failed:', error);
        // Clean up the property if gallery fails
        if (isAdmin) {
          await db.deleteAsAdmin(userId, s.properties, eq(s.properties.id, propertyId));
        } else {
          await db.deleteAsUser(userId, s.properties, eq(s.properties.id, propertyId));
        }
        throw new Error(`Gallery creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Handle amenities
    if (amenities && amenities.length > 0) {
      const amenityRelations = amenities.map((amenity) => ({
        propertyId,
        amenityId: amenity.id,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.amenitiesOnProperties, amenityRelations);
      } else {
        await db.insertAsUser(userId, s.amenitiesOnProperties, amenityRelations);
      }
    }

    // Handle activities
    if (activities && activities.length > 0) {
      const activityRelations = activities.map((activity) => ({
        propertyId,
        activityId: activity.id,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.activitiesOnProperties, activityRelations);
      } else {
        await db.insertAsUser(userId, s.activitiesOnProperties, activityRelations);
      }
    }

    // Handle safety & hygiene
    if (safetyHygiene && safetyHygiene.length > 0) {
      const safetyRelations = safetyHygiene.map((safety) => ({
        propertyId,
        safetyHygieneId: safety.id,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.safetyHygieneOnProperties, safetyRelations);
      } else {
        await db.insertAsUser(userId, s.safetyHygieneOnProperties, safetyRelations);
      }
    }

    // Handle special dates
    if (specialDates && specialDates.length > 0) {
      const specialDateData = specialDates.map((date) => ({
        propertyId,
        date: date.date,
        price: date.price,
        adultExtraGuestCharge: date.adultExtraGuestCharge,
        childExtraGuestCharge: date.childExtraGuestCharge,
        infantExtraGuestCharge: date.infantExtraGuestCharge,
        baseGuestCount: date.baseGuestCount,
        discount: date.discount,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.specialDates, specialDateData);
      } else {
        await db.insertAsUser(userId, s.specialDates, specialDateData);
      }
    }

    // Handle owner
    if (owner) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.ownersOnProperties, {
          propertyId,
          ownerId: owner.id,
        });
      } else {
        await db.insertAsUser(userId, s.ownersOnProperties, {
          propertyId,
          ownerId: owner.id,
        });
      }
    }

    // Handle manager
    if (manager) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.managersOnProperties, {
          propertyId,
          managerId: manager.id,
        });
      } else {
        await db.insertAsUser(userId, s.managersOnProperties, {
          propertyId,
          managerId: manager.id,
        });
      }
    }

    // Handle caretaker
    if (caretaker) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.caretakersOnProperties, {
          propertyId,
          caretakerId: caretaker.id,
        });
      } else {
        await db.insertAsUser(userId, s.caretakersOnProperties, {
          propertyId,
          caretakerId: caretaker.id,
        });
      }
    }

    // Handle discount plan
    if (discountPlan) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.propertyDiscountPlans, {
          propertyId,
          discountPlanId: discountPlan.id,
        });
      } else {
        await db.insertAsUser(userId, s.propertyDiscountPlans, {
          propertyId,
          discountPlanId: discountPlan.id,
        });
      }
    }

    // Handle cancellation plans
    if (shortTermCancellationPlan) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.propertyCancellationPlans, {
          propertyId,
          cancellationPlanId: shortTermCancellationPlan.id,
        });
      } else {
        await db.insertAsUser(userId, s.propertyCancellationPlans, {
          propertyId,
          cancellationPlanId: shortTermCancellationPlan.id,
        });
      }
    }

    if (longTermCancellationPlan) {
      if (isAdmin) {
        await db.insertAsAdmin(userId, s.propertyCancellationPlans, {
          propertyId,
          cancellationPlanId: longTermCancellationPlan.id,
        });
      } else {
        await db.insertAsUser(userId, s.propertyCancellationPlans, {
          propertyId,
          cancellationPlanId: longTermCancellationPlan.id,
        });
      }
    }

    // Handle blocked dates
    if (bookedDates && bookedDates.length > 0) {
      const blockedDateData = bookedDates.map((date) => ({
        propertyId,
        blockedDate: date,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.blockedDates, blockedDateData);
      } else {
        await db.insertAsUser(userId, s.blockedDates, blockedDateData);
      }
    }

    // Handle spaces
    if (spaces && spaces.length > 0) {
      const photos = isAdmin
        ? await db.insertAsAdmin(
          userId,
          s.photos,
          spaces.map((space) => ({
            photoUrl: space.photo,
            altText: space.name,
          }))
        )
        : await db.insertAsUser(
          userId,
          s.photos,
          spaces.map((space) => ({
            photoUrl: space.photo,
            altText: space.name,
          }))
        );

      const spaceRelations = spaces.map((space, index) => ({
        propertyId,
        spaceId: space.id,
        name: space.name,
        photo: photos[index]?.id,
        title: space.title,
        description: space.description,
      }));

      if (isAdmin) {
        await db.insertAsAdmin(userId, s.spaceProperties, spaceRelations);
      } else {
        await db.insertAsUser(userId, s.spaceProperties, spaceRelations);
      }
    }

    // Return the created property with all relationships
    return await this.getPropertyById(propertyId);
  }

  /**
   * Update property with all relationships - Updated for admin support
   */
  static async updateProperty(
    id: string,
    input: UpdatePropertyInput,
    userId: string,
    isAdmin: boolean = false
  ) {
    // Check if property exists
    const [existing] = await db
      .select()
      .from(s.properties)
      .where(eq(s.properties.id, id))
      .limit(1);

    if (!existing) {
      throw new Error("Property not found");
    }

    const {
      amenities,
      activities,
      safetyHygiene,
      specialDates,
      owner,
      manager,
      caretaker,
      discountPlan,
      shortTermCancellationPlan,
      longTermCancellationPlan,
      gallery,
      bookedDates,
      spaces,
      ...propertyData
    } = input;

    console.log('Updating property with gallery:', gallery?.length || 0, 'items');

    // Update the property
    const merged = { ...existing, ...propertyData };

    if (isAdmin) {
      await db.updateAsAdmin(
        userId,
        s.properties,
        merged as any,
        eq(s.properties.id, id)
      );
    } else {
      await db.updateAsUser(
        userId,
        s.properties,
        merged as any,
        eq(s.properties.id, id)
      );
    }

    // Handle gallery update
    if (gallery !== undefined) {
      try {
        await this.handleGallery(id, gallery, userId, true, isAdmin);
      } catch (error) {
        console.error('Gallery update failed:', error);
        throw new Error(`Gallery update failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Handle amenities
    if (amenities !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.amenitiesOnProperties,
          eq(s.amenitiesOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.amenitiesOnProperties,
          eq(s.amenitiesOnProperties.propertyId, id)
        );
      }

      if (amenities.length > 0) {
        const amenityRelations = amenities.map((amenity) => ({
          propertyId: id,
          amenityId: amenity.id,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.amenitiesOnProperties, amenityRelations);
        } else {
          await db.insertAsUser(userId, s.amenitiesOnProperties, amenityRelations);
        }
      }
    }

    // Handle activities
    if (activities !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.activitiesOnProperties,
          eq(s.activitiesOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.activitiesOnProperties,
          eq(s.activitiesOnProperties.propertyId, id)
        );
      }

      if (activities.length > 0) {
        const activityRelations = activities.map((activity) => ({
          propertyId: id,
          activityId: activity.id,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.activitiesOnProperties, activityRelations);
        } else {
          await db.insertAsUser(userId, s.activitiesOnProperties, activityRelations);
        }
      }
    }

    // Handle safety & hygiene
    if (safetyHygiene !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.safetyHygieneOnProperties,
          eq(s.safetyHygieneOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.safetyHygieneOnProperties,
          eq(s.safetyHygieneOnProperties.propertyId, id)
        );
      }

      if (safetyHygiene.length > 0) {
        const safetyRelations = safetyHygiene.map((safety) => ({
          propertyId: id,
          safetyHygieneId: safety.id,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.safetyHygieneOnProperties, safetyRelations);
        } else {
          await db.insertAsUser(userId, s.safetyHygieneOnProperties, safetyRelations);
        }
      }
    }

    // Handle special dates
    if (specialDates !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.specialDates,
          eq(s.specialDates.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.specialDates,
          eq(s.specialDates.propertyId, id)
        );
      }

      if (specialDates.length > 0) {
        const specialDateData = specialDates.map((date) => ({
          propertyId: id,
          date: date.date,
          price: date.price,
          adultExtraGuestCharge: date.adultExtraGuestCharge,
          childExtraGuestCharge: date.childExtraGuestCharge,
          infantExtraGuestCharge: date.infantExtraGuestCharge,
          baseGuestCount: date.baseGuestCount,
          discount: date.discount,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.specialDates, specialDateData);
        } else {
          await db.insertAsUser(userId, s.specialDates, specialDateData);
        }
      }
    }

    // Handle owner
    if (owner !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.ownersOnProperties,
          eq(s.ownersOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.ownersOnProperties,
          eq(s.ownersOnProperties.propertyId, id)
        );
      }

      if (owner) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.ownersOnProperties, {
            propertyId: id,
            ownerId: owner.id,
          });
        } else {
          await db.insertAsUser(userId, s.ownersOnProperties, {
            propertyId: id,
            ownerId: owner.id,
          });
        }
      }
    }

    // Handle manager
    if (manager !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.managersOnProperties,
          eq(s.managersOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.managersOnProperties,
          eq(s.managersOnProperties.propertyId, id)
        );
      }

      if (manager) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.managersOnProperties, {
            propertyId: id,
            managerId: manager.id,
          });
        } else {
          await db.insertAsUser(userId, s.managersOnProperties, {
            propertyId: id,
            managerId: manager.id,
          });
        }
      }
    }

    // Handle caretaker
    if (caretaker !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.caretakersOnProperties,
          eq(s.caretakersOnProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.caretakersOnProperties,
          eq(s.caretakersOnProperties.propertyId, id)
        );
      }

      if (caretaker) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.caretakersOnProperties, {
            propertyId: id,
            caretakerId: caretaker.id,
          });
        } else {
          await db.insertAsUser(userId, s.caretakersOnProperties, {
            propertyId: id,
            caretakerId: caretaker.id,
          });
        }
      }
    }

    // Handle discount plan
    if (discountPlan !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.propertyDiscountPlans,
          eq(s.propertyDiscountPlans.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.propertyDiscountPlans,
          eq(s.propertyDiscountPlans.propertyId, id)
        );
      }

      if (discountPlan) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.propertyDiscountPlans, {
            propertyId: id,
            discountPlanId: discountPlan.id,
          });
        } else {
          await db.insertAsUser(userId, s.propertyDiscountPlans, {
            propertyId: id,
            discountPlanId: discountPlan.id,
          });
        }
      }
    }

    // Handle cancellation plans
    if (
      shortTermCancellationPlan !== undefined ||
      longTermCancellationPlan !== undefined
    ) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.propertyCancellationPlans,
          eq(s.propertyCancellationPlans.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.propertyCancellationPlans,
          eq(s.propertyCancellationPlans.propertyId, id)
        );
      }

      if (shortTermCancellationPlan) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.propertyCancellationPlans, {
            propertyId: id,
            cancellationPlanId: shortTermCancellationPlan.id,
          });
        } else {
          await db.insertAsUser(userId, s.propertyCancellationPlans, {
            propertyId: id,
            cancellationPlanId: shortTermCancellationPlan.id,
          });
        }
      }

      if (longTermCancellationPlan) {
        if (isAdmin) {
          await db.insertAsAdmin(userId, s.propertyCancellationPlans, {
            propertyId: id,
            cancellationPlanId: longTermCancellationPlan.id,
          });
        } else {
          await db.insertAsUser(userId, s.propertyCancellationPlans, {
            propertyId: id,
            cancellationPlanId: longTermCancellationPlan.id,
          });
        }
      }
    }

    // Handle blocked dates
    if (bookedDates !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.blockedDates,
          eq(s.blockedDates.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.blockedDates,
          eq(s.blockedDates.propertyId, id)
        );
      }

      if (bookedDates.length > 0) {
        const blockedDateData = bookedDates.map((date) => ({
          propertyId: id,
          blockedDate: date,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.blockedDates, blockedDateData);
        } else {
          await db.insertAsUser(userId, s.blockedDates, blockedDateData);
        }
      }
    }

    // Handle spaces
    if (spaces !== undefined) {
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.spaceProperties,
          eq(s.spaceProperties.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.spaceProperties,
          eq(s.spaceProperties.propertyId, id)
        );
      }

      if (spaces.length > 0) {
        const photos = isAdmin
          ? await db.insertAsAdmin(
            userId,
            s.photos,
            spaces.map((space) => ({
              photoUrl: space.photo,
              altText: space.name,
              propertyId: id,
            }))
          )
          : await db.insertAsUser(
            userId,
            s.photos,
            spaces.map((space) => ({
              photoUrl: space.photo,
              altText: space.name,
              propertyId: id,
            }))
          );

        const spaceRelations = spaces.map((space, index) => ({
          propertyId: id,
          spaceId: space.id,
          name: space.name,
          photo: photos[index]?.id,
          title: space.title,
          description: space.description,
        }));

        if (isAdmin) {
          await db.insertAsAdmin(userId, s.spaceProperties, spaceRelations);
        } else {
          await db.insertAsUser(userId, s.spaceProperties, spaceRelations);
        }
      }
    }

    // Return the updated property
    return await this.getPropertyById(id);
  }

  // ************* TEMPORARY ***************
  /**
 * Copy of create propery which uses insterAsUser, can be delet later 
 */
  static async createProperty2(input: CreatePropertyInput, userId: string) {
    const {
      amenities,
      activities,
      safetyHygiene,
      specialDates,
      owner,
      manager,
      caretaker,
      discountPlan,
      shortTermCancellationPlan,
      longTermCancellationPlan,
      gallery,
      bookedDates,
      spaces,
      ...propertyData
    } = input;

    // Create the property
    const result = await db.insertAsUser(userId, s.properties, propertyData);

    if (!result.length) {
      throw new Error("Failed to create property");
    }

    const propertyId = result[0]!.id;

    // ✅ 2. Automatically add creator as Owner
    await db.insertAsUser(userId, s.ownersOnProperties, {
      propertyId,
      ownerId: userId,
    });

    // Handle amenities
    if (amenities && amenities.length > 0) {
      const amenityRelations = amenities.map((amenity) => ({
        propertyId,
        amenityId: amenity.id,
      }));
      await db.insertAsUser(userId, s.amenitiesOnProperties, amenityRelations);
    }

    // Handle activities
    if (activities && activities.length > 0) {
      const activityRelations = activities.map((activity) => ({
        propertyId,
        activityId: activity.id,
      }));
      await db.insertAsUser(
        userId,
        s.activitiesOnProperties,
        activityRelations
      );
    }

    // Handle safety & hygiene
    if (safetyHygiene && safetyHygiene.length > 0) {
      const safetyRelations = safetyHygiene.map((safety) => ({
        propertyId,
        safetyHygieneId: safety.id,
      }));
      await db.insertAsUser(
        userId,
        s.safetyHygieneOnProperties,
        safetyRelations
      );
    }

    // Handle special dates
    if (specialDates && specialDates.length > 0) {
      const specialDateData = specialDates.map((date) => ({
        propertyId,
        date: date.date,
        price: date.price,
        adultExtraGuestCharge: date.adultExtraGuestCharge,
        childExtraGuestCharge: date.childExtraGuestCharge,
        infantExtraGuestCharge: date.infantExtraGuestCharge,
        baseGuestCount: date.baseGuestCount,
        discount: date.discount,
      }));
      await db.insertAsUser(userId, s.specialDates, specialDateData);
    }

    // Handle owner
    if (owner) {
      await db.insertAsUser(userId, s.ownersOnProperties, {
        propertyId,
        ownerId: owner.id,
      });
    }

    // Handle manager
    if (manager) {
      await db.insertAsUser(userId, s.managersOnProperties, {
        propertyId,
        managerId: manager.id,
      });
    }

    // Handle caretaker
    if (caretaker) {
      await db.insertAsUser(userId, s.caretakersOnProperties, {
        propertyId,
        caretakerId: caretaker.id,
      });
    }

    // Handle discount plan
    if (discountPlan) {
      await db.insertAsUser(userId, s.propertyDiscountPlans, {
        propertyId,
        discountPlanId: discountPlan.id,
      });
    }

    // Handle cancellation plans
    if (shortTermCancellationPlan) {
      await db.insertAsUser(userId, s.propertyCancellationPlans, {
        propertyId,
        cancellationPlanId: shortTermCancellationPlan.id,
      });
    }

    if (longTermCancellationPlan) {
      await db.insertAsUser(userId, s.propertyCancellationPlans, {
        propertyId,
        cancellationPlanId: longTermCancellationPlan.id,
      });
    }

    // Handle blocked dates
    if (bookedDates && bookedDates.length > 0) {
      const blockedDateData = bookedDates.map((date) => ({
        propertyId,
        blockedDate: date,
      }));
      await db.insertAsUser(userId, s.blockedDates, blockedDateData);
    }

    // Handle spaces
    if (spaces && spaces.length > 0) {
      const photos = await db.insertAsUser(
        userId,
        s.photos,
        spaces.map((space) => ({
          photoUrl: space.photo,
          altText: space.name,
        }))
      );
      const spaceRelations = spaces.map((space, index) => ({
        propertyId,
        spaceId: space.id,
        name: space.name,
        photo: photos[index]?.id,
        title: space.title,
        description: space.description,
      }));

      await db.insertAsUser(userId, s.spaceProperties, spaceRelations);
    }

    // Return the created property with all relationships
    // return await this.getPropertyById(propertyId);
    return propertyId;
  }

  /**
 * Copy of update propery which uses insterAsUser, can be delet later 
   */
  static async updateProperty2(
    id: string,
    input: UpdatePropertyInput,
    userId: string
  ) {
    // Check if property exists
    const [existing] = await db
      .select()
      .from(s.properties)
      .where(eq(s.properties.id, id))
      .limit(1);

    if (!existing) {
      throw new Error("Property not found");
    }

    const {
      amenities,
      activities,
      safetyHygiene,
      specialDates,
      owner,
      manager,
      caretaker,
      discountPlan,
      shortTermCancellationPlan,
      longTermCancellationPlan,
      gallery,
      bookedDates,
      spaces,
      ...propertyData
    } = input;

    // Update the property
    const merged = { ...existing, ...propertyData };
    await db.updateAsUser(
      userId,
      s.properties,
      merged as any,
      eq(s.properties.id, id)
    );

    // Handle amenities
    if (amenities !== undefined) {
      await db.deleteAsUser(
        userId,
        s.amenitiesOnProperties,
        eq(s.amenitiesOnProperties.propertyId, id)
      );

      if (amenities.length > 0) {
        const amenityRelations = amenities.map((amenity) => ({
          propertyId: id,
          amenityId: amenity.id,
        }));
        await db.insertAsUser(
          userId,
          s.amenitiesOnProperties,
          amenityRelations
        );
      }
    }

    // Handle activities
    if (activities !== undefined) {
      await db.deleteAsUser(
        userId,
        s.activitiesOnProperties,
        eq(s.activitiesOnProperties.propertyId, id)
      );

      if (activities.length > 0) {
        const activityRelations = activities.map((activity) => ({
          propertyId: id,
          activityId: activity.id,
        }));
        await db.insertAsUser(
          userId,
          s.activitiesOnProperties,
          activityRelations
        );
      }
    }

    // Handle safety & hygiene
    if (safetyHygiene !== undefined) {
      await db.deleteAsUser(
        userId,
        s.safetyHygieneOnProperties,
        eq(s.safetyHygieneOnProperties.propertyId, id)
      );

      if (safetyHygiene.length > 0) {
        const safetyRelations = safetyHygiene.map((safety) => ({
          propertyId: id,
          safetyHygieneId: safety.id,
        }));
        await db.insertAsUser(
          userId,
          s.safetyHygieneOnProperties,
          safetyRelations
        );
      }
    }

    // Handle special dates
    if (specialDates !== undefined) {
      await db.deleteAsUser(
        userId,
        s.specialDates,
        eq(s.specialDates.propertyId, id)
      );

      if (specialDates.length > 0) {
        const specialDateData = specialDates.map((date) => ({
          propertyId: id,
          date: date.date,
          price: date.price,
          adultExtraGuestCharge: date.adultExtraGuestCharge,
          childExtraGuestCharge: date.childExtraGuestCharge,
          infantExtraGuestCharge: date.infantExtraGuestCharge,
          baseGuestCount: date.baseGuestCount,
          discount: date.discount,
        }));
        await db.insertAsUser(userId, s.specialDates, specialDateData);
      }
    }

    // Handle owner
    if (owner !== undefined) {
      await db.deleteAsUser(
        userId,
        s.ownersOnProperties,
        eq(s.ownersOnProperties.propertyId, id)
      );

      if (owner) {
        await db.insertAsUser(userId, s.ownersOnProperties, {
          propertyId: id,
          ownerId: owner.id,
        });
      }
    }

    // Handle manager
    if (manager !== undefined) {
      await db.deleteAsUser(
        userId,
        s.managersOnProperties,
        eq(s.managersOnProperties.propertyId, id)
      );

      if (manager) {
        await db.insertAsUser(userId, s.managersOnProperties, {
          propertyId: id,
          managerId: manager.id,
        });
      }
    }

    // Handle caretaker
    if (caretaker !== undefined) {
      await db.deleteAsUser(
        userId,
        s.caretakersOnProperties,
        eq(s.caretakersOnProperties.propertyId, id)
      );

      if (caretaker) {
        await db.insertAsUser(userId, s.caretakersOnProperties, {
          propertyId: id,
          caretakerId: caretaker.id,
        });
      }
    }

    // Handle discount plan
    if (discountPlan !== undefined) {
      await db.deleteAsUser(
        userId,
        s.propertyDiscountPlans,
        eq(s.propertyDiscountPlans.propertyId, id)
      );

      if (discountPlan) {
        await db.insertAsUser(userId, s.propertyDiscountPlans, {
          propertyId: id,
          discountPlanId: discountPlan.id,
        });
      }
    }

    // Handle cancellation plans
    if (
      shortTermCancellationPlan !== undefined ||
      longTermCancellationPlan !== undefined
    ) {
      await db.deleteAsUser(
        userId,
        s.propertyCancellationPlans,
        eq(s.propertyCancellationPlans.propertyId, id)
      );

      if (shortTermCancellationPlan) {
        await db.insertAsUser(userId, s.propertyCancellationPlans, {
          propertyId: id,
          cancellationPlanId: shortTermCancellationPlan.id,
        });
      }

      if (longTermCancellationPlan) {
        await db.insertAsUser(userId, s.propertyCancellationPlans, {
          propertyId: id,
          cancellationPlanId: longTermCancellationPlan.id,
        });
      }
    }

    // Handle blocked dates
    if (bookedDates !== undefined) {
      await db.deleteAsUser(
        userId,
        s.blockedDates,
        eq(s.blockedDates.propertyId, id)
      );

      if (bookedDates.length > 0) {
        const blockedDateData = bookedDates.map((date) => ({
          propertyId: id,
          blockedDate: date,
        }));
        await db.insertAsUser(userId, s.blockedDates, blockedDateData);
      }
    }

    // Handle spaces
    if (spaces !== undefined) {
      await db.deleteAsUser(
        userId,
        s.spaceProperties,
        eq(s.spaceProperties.propertyId, id)
      );

      if (spaces.length > 0) {
        const photos = await db.insertAsUser(
          userId,
          s.photos,
          spaces.map((space) => ({
            photoUrl: space.photo,
            altText: space.name,
            propertyId: id,
          }))
        );
        const spaceRelations = spaces.map((space, index) => ({
          propertyId: id,
          spaceId: space.id,
          name: space.name,
          photo: photos[index]?.id,
          title: space.title,
          description: space.description,
        }));

        await db.insertAsUser(userId, s.spaceProperties, spaceRelations);
      }
    }

    // Return the updated property
    // return await this.getPropertyById(id);
    return id;
  }

  /**
   * Get one property by ID directly from the database
   */
  static async getOnePropertyById(id: string): Promise<PropertyDataWithRole> {
    const [data] = await db
      .select(propertyFields)
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
      .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
      .where(eq(s.properties.id, id))
      .limit(1);

    if (!data || !data.id) {
      throw new Error("Property not found or missing ID.");
    }

    return {
      ...data,
      role: "Owner", // or null/undefined if you prefer
    };
  }


  static async getPropertiesByUserId(userId: string): Promise<PropertyDataWithRole[]> {
    const results = await db
      .select(propertyFields)
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
      .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
      .where(eq(s.properties.createdBy, userId));

    return results.map((x) => ({
      ...x,
      role: "Owner", // owner by default
    }));
  }


  // ************* TEMPORARY ***************


  /**
   * Delete property with proper cascade handling - Updated for admin support
   */
  static async deleteProperty(id: string, userId: string, isAdmin: boolean = false) {
    const [existing] = await db
      .select({ id: s.properties.id })
      .from(s.properties)
      .where(eq(s.properties.id, id))
      .limit(1);

    if (!existing) {
      throw new Error("Property not found");
    }

    // Delete all related records first to avoid foreign key constraint violations
    try {
      // 1. Get all photo IDs associated with this property
      const propertyPhotos = await db
        .select({ photoId: s.propertyPhotos.photoId })
        .from(s.propertyPhotos)
        .where(eq(s.propertyPhotos.propertyId, id));

      const photoIds = propertyPhotos.map(p => p.photoId);

      // 2. Delete property photo relationships first
      if (isAdmin) {
        await db.deleteAsAdmin(
          userId,
          s.propertyPhotos,
          eq(s.propertyPhotos.propertyId, id)
        );
      } else {
        await db.deleteAsUser(
          userId,
          s.propertyPhotos,
          eq(s.propertyPhotos.propertyId, id)
        );
      }

      // 3. Delete the photos themselves
      if (photoIds.length > 0) {
        if (isAdmin) {
          await db.deleteAsAdmin(
            userId,
            s.photos,
            inArray(s.photos.id, photoIds)
          );
        } else {
          await db.deleteAsUser(
            userId,
            s.photos,
            inArray(s.photos.id, photoIds)
          );
        }
      }

      // 4. Delete other related records
      const relatedTables = [
        { table: s.amenitiesOnProperties, condition: eq(s.amenitiesOnProperties.propertyId, id) },
        { table: s.activitiesOnProperties, condition: eq(s.activitiesOnProperties.propertyId, id) },
        { table: s.safetyHygieneOnProperties, condition: eq(s.safetyHygieneOnProperties.propertyId, id) },
        { table: s.specialDates, condition: eq(s.specialDates.propertyId, id) },
        { table: s.ownersOnProperties, condition: eq(s.ownersOnProperties.propertyId, id) },
        { table: s.managersOnProperties, condition: eq(s.managersOnProperties.propertyId, id) },
        { table: s.caretakersOnProperties, condition: eq(s.caretakersOnProperties.propertyId, id) },
        { table: s.propertyDiscountPlans, condition: eq(s.propertyDiscountPlans.propertyId, id) },
        { table: s.propertyCancellationPlans, condition: eq(s.propertyCancellationPlans.propertyId, id) },
        { table: s.blockedDates, condition: eq(s.blockedDates.propertyId, id) },
        { table: s.spaceProperties, condition: eq(s.spaceProperties.propertyId, id) }
      ];

      // Delete from each related table
      for (const { table, condition } of relatedTables) {
        try {
          if (isAdmin) {
            await db.deleteAsAdmin(userId, table, condition);
          } else {
            await db.deleteAsUser(userId, table, condition);
          }
        } catch (err) {
          // Continue if the table deletion fails (might not exist)
          console.log(`Warning: Could not delete from related table:`, err);
        }
      }

      // 5. Finally delete the property itself
      if (isAdmin) {
        await db.deleteAsAdmin(userId, s.properties, eq(s.properties.id, id));
      } else {
        await db.deleteAsUser(userId, s.properties, eq(s.properties.id, id));
      }

    } catch (error) {
      console.error("Error during property deletion:", error);
      throw new Error(`Failed to delete property: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get properties by owner phone
   */
  static async getPropertiesByOwnerPhone(ownerPhone: string) {
    const properties = await db
      .select({
        id: s.ownersOnProperties.propertyId,
      })
      .from(s.ownersOnProperties)
      .innerJoin(s.users, eq(s.ownersOnProperties.ownerId, s.users.id))
      .where(eq(s.users.mobileNumber, ownerPhone));

    if (properties.length === 0) {
      return [];
    }

    const propertyIds = properties.map((p) => p.id);
    const result = await db
      .select()
      .from(s.propertyDetailView)
      .where(inArray(s.propertyDetailView.id, propertyIds))
      .orderBy(desc(s.propertyDetailView.weight));

    return result;
  }

  /**
   * Search properties with filters
   */
  // static async searchProperties(input: PropertySearchInput) {
  //   const { location, GuestCount } = input;

  //   let baseQuery = db.select().from(s.propertyDetailView).$dynamic();
  //   const conditions: any[] = [
  //     gte(s.propertyDetailView.maxGuestCount, GuestCount || 0),
  //   ];

  //   if (location) {
  //     const locationIds = await db
  //       .select({ areaId: s.areas.id })
  //       .from(s.areas)
  //       .where(inArray(s.areas.slug, location.split(",")));
  //     conditions.push(
  //       inArray(
  //         s.propertyDetailView.areaId,
  //         locationIds.map((l) => l.areaId)
  //       )
  //     );
  //   }

  //   const result = await baseQuery
  //     .where(and(...conditions))
  //     .orderBy(desc(s.propertyDetailView.weight));

  //   return result;
  // }

  static async searchProperties(input: PropertySearchInput) {
    const { location, startdate, enddate, GuestCount } = input;
  
    let baseQuery = db.select().from(s.propertyDetailView).$dynamic();
    const conditions: any[] = [
      gte(s.propertyDetailView.maxGuestCount, GuestCount || 0),
    ];
  
    // 🔹 Location filter
    if (location) {
      const locationIds = await db
        .select({ areaId: s.areas.id })
        .from(s.areas)
        .where(inArray(s.areas.slug, location.split(",")));
  
      if (locationIds.length > 0) {
        conditions.push(
          inArray(
            s.propertyDetailView.areaId,
            locationIds.map((l) => l.areaId)
          )
        );
      }
    }
  
    const result = await baseQuery
      .where(and(...conditions))
      .orderBy(desc(s.propertyDetailView.weight));
  
    // 🔹 If no dates provided, return directly
    if (!startdate || !enddate) {
      return result;
    }
  
    // 🔹 Otherwise, filter by availability
    const filteredResult = [];
    for (const property of result) {
      const bookings = await db
        .select()
        .from(s.bookings)
        .where(
          and(
            eq(s.bookings.propertyId, property.id),
            or(
              // booking starts in range
              and(
                gte(s.bookings.checkinDate, startdate),
                lte(s.bookings.checkinDate, enddate)
              ),
              // booking ends in range
              and(
                gte(s.bookings.checkoutDate, startdate),
                lte(s.bookings.checkoutDate, enddate)
              ),
              // booking fully covers the range
              and(
                lte(s.bookings.checkinDate, startdate),
                gte(s.bookings.checkoutDate, enddate)
              )
            )
          )
        );
  
      if (bookings.length === 0) {
        filteredResult.push(property);
      }
    }
  
    return filteredResult;
  }
  

  /**
   * Paginate properties
   */
  static async paginateProperties(input: PropertyPaginationInput) {
    const {
      perPage = 1000,
      orderBy = "weight",
      searchBy,
      searchKey,
      pageNumber,
      sortorder = "desc",
    } = input;

    console.log(searchBy, searchKey);

    let baseQuery = db.select().from(s.propertyDetailView).$dynamic();

    if (searchBy && searchKey) {
      if (searchBy === "propertyName") {
        baseQuery = baseQuery.where(
          eq(sql`lower(${s.propertyDetailView.propertyName})`, searchKey)
        );
      } else if (searchBy === "propertyCode") {
        baseQuery = baseQuery.where(
          eq(sql`lower(${s.propertyDetailView.propertyCode})`, searchKey)
        );
      } else if (searchBy === "location") {
        baseQuery = baseQuery.where(
          inArray(s.propertyDetailView.areaId, searchKey.split(","))
        );
      }
    }

    if (pageNumber && perPage) {
      const offset = (pageNumber - 1) * perPage;
      baseQuery = baseQuery.offset(offset).limit(perPage);
    }

    const result = await baseQuery;
    return {
      data: result,
      totalCount: result.length,
    };
  }

  /**
   * Checks if the given user is an owner of the specified property
   */
  static async isOwner(propertyId: string, userId: string): Promise<boolean> {
    const res = await db
      .select()
      .from(s.ownersOnProperties)
      .where(
        and(
          eq(s.ownersOnProperties.propertyId, propertyId),
          eq(s.ownersOnProperties.ownerId, userId)
        )
      );
    if (res.length === 0) {
      return false;
    }
    return true;
  }

  /**
   * Checks if the given user is a manager of the specified property
   */
  static async isManager(propertyId: string, userId: string): Promise<boolean> {
    const res = await db
      .select()
      .from(s.managersOnProperties)
      .where(
        and(
          eq(s.managersOnProperties.propertyId, propertyId),
          eq(s.managersOnProperties.managerId, userId)
        )
      );
    if (res.length === 0) {
      return false;
    }
    return true;
  }

  /**
   * Checks if the given user is a caretaker of the specified property
   */
  static async isCaretaker(propertyId: string, userId: string): Promise<boolean> {
    const res = await db
      .select()
      .from(s.caretakersOnProperties)
      .where(
        and(
          eq(s.caretakersOnProperties.propertyId, propertyId),
          eq(s.caretakersOnProperties.caretakerId, userId)
        )
      );
    if (res.length === 0) {
      return false;
    }
    return true;
  }

  /**
   * Checks if the given user has access to the property (as an owner or manager)
   */
  static async hasPropertyAccess(propertyId: string, userId: string): Promise<boolean> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (isOwner) {
      return true;
    }
    const isManager = await this.isManager(propertyId, userId);
    if (isManager) {
      return true;
    }
    return false;
  }

  /**
   * Fetches all properties accessible to a user, filtered by their role (Owner/Manager/Caretaker)
   */
  static async getPropertiesRole(
    role: UserRole | null = null,
    userId: string
  ): Promise<PropertyDataWithRole[]> {
    const res: PropertyDataWithRole[] = [];
    // console.log("********* property.Controller->getPropertiesDb->ENTRING FN")

    if (role === "Owner" || role === null) {
      // console.log("********* property.Controller->getPropertiesDb->ENTRING ROLE=owner")
      // console.log("********* this.userId=",userId);
      try {
        const ownerResults = await db
          .select(propertyFields)
          .from(s.properties)
          .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
          .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
          .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
          .leftJoin(
            s.ownersOnProperties,
            eq(s.properties.id, s.ownersOnProperties.propertyId)
          )
          .where(eq(s.ownersOnProperties.ownerId, userId));
        res.push(
          ...ownerResults
            .filter(Boolean)
            .map((x) => ({ ...x, role: "Owner" } as const))
        );
      } catch (err) {
        console.error("🔥 SQL ERROR in getProperties (Owner):", err);
        throw err;
      }
    }

    if (role === "Manager" || role === null) {
      const managerResults = await db
        .select(propertyFields)
        .from(s.properties)
        .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
        .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
        .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
        .leftJoin(
          s.managersOnProperties,
          eq(s.properties.id, s.managersOnProperties.propertyId)
        )
        .where(eq(s.managersOnProperties.managerId, userId));

      // console.log("********* property.Controller->Manager Results:", managerResults);

      res.push(
        ...managerResults
          .filter(Boolean)
          .map((x) => ({ ...x, role: "Manager" } as const))
      );
    }

    if (role === "Caretaker" || role === null) {
      const caretakerResults = await db
        .select(propertyFields)
        .from(s.properties)
        .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
        .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
        .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
        .leftJoin(
          s.caretakersOnProperties,
          eq(s.properties.id, s.caretakersOnProperties.propertyId)
        )
        .where(eq(s.caretakersOnProperties.caretakerId, userId));

      // console.log("********* property.Controller->Caretaker Results:", caretakerResults);

      res.push(
        ...caretakerResults
          .filter(Boolean)
          .map((x) => ({ ...x, role: "Caretaker" } as const))
      );
    }

    return res;
  }

  /**
   * Fetches a single property with role-based access for the given user
   */
  static async getOnePropertyRole(id: string, userId: string): Promise<PropertyDataWithRole> {
    // Owner
    let res = await db
      .select(propertyFields)
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
      .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
      .leftJoin(
        s.ownersOnProperties,
        eq(s.properties.id, s.ownersOnProperties.propertyId)
      )
      .where(
        and(eq(s.properties.id, id), eq(s.ownersOnProperties.ownerId, userId))
      );
    if (res.length !== 0) {
      const data = res[0];

      if (!data?.id) {
        throw new Error("Invalid property data: missing ID.");
      }
      return {
        ...data,
        role: "Owner",
      };
    }
    // Manager
    res = await db
      .select(propertyFields)
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
      .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
      .leftJoin(
        s.managersOnProperties,
        eq(s.properties.id, s.managersOnProperties.propertyId)
      )
      .where(
        and(
          eq(s.properties.id, id),
          eq(s.managersOnProperties.managerId, userId)
        )
      );
    if (res.length !== 0) {
      const data = res[0];

      if (!data?.id) {
        throw new Error("Invalid property data: missing ID.");
      }
      return { ...data, role: "Manager" };
    }
    // Caretaker
    res = await db
      .select(propertyFields)
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.properties.cityId, s.cities.id))
      .leftJoin(s.states, eq(s.properties.stateId, s.states.id))
      .leftJoin(
        s.caretakersOnProperties,
        eq(s.properties.id, s.caretakersOnProperties.propertyId)
      )
      .where(eq(s.caretakersOnProperties.caretakerId, userId));

    if (res.length !== 0) {
      const data = res[0];

      if (!data?.id) {
        throw new Error("Invalid property data: missing ID.");
      }
      return { ...data, role: "Caretaker" };
    }

    throw new Error("Property Not found.");
  }

  /**
   *  Retrieves special/custom pricing dates for a property within a given month and year.
   */
  static async getCustomPricing(
    propertyId: string,
    month: number,
    year: number
  ): Promise<SpecialDateData[]> {
    if (month < 1 || month > 12) {
      throw new Error("Invalid Month.");
    }

    const date = DateTime.fromObject({ month, year });
    const monthStart = date.startOf("month").toSQLDate();
    const monthEnd = date.endOf("month").toSQLDate();

    if (!monthStart || !monthEnd) {
      throw new Error("Server Error: Failed to get pricing.");
    }

    const res = await db
      .selectDistinctOn([specialDateFields.date], specialDateFields)
      .from(s.specialDates)
      .leftJoin(s.properties, eq(s.specialDates.propertyId, s.properties.id))
      .where(
        and(
          eq(s.specialDates.propertyId, propertyId),
          gte(s.specialDates.date, monthStart),
          lte(s.specialDates.date, monthEnd)
        )
      )
      .orderBy(specialDateFields.date, s.specialDates.createdAt);

    return res;
  }

  /**
   * Adds custom pricing for a property between a specified date range (inclusive).
   */
  static async addCustomPricing(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    price: number,
    userId: string
  ) {
    // Input check Dates
    const startDate = _startDate && DateTime.fromSQL(_startDate);
    if (!startDate || !startDate.isValid)
      throw new Error("Please select a date.");
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : startDate;
    if (!endDate || !endDate.isValid) {
      throw new Error("Please select a date.");
    }

    // Input Check Price
    if (price <= 0) {
      throw new Error("Please enter valid price.");
    }

    // Verify that user owns the property
    const isPropertyOwner = await this.hasPropertyAccess(propertyId, userId);
    if (!isPropertyOwner) {
      throw new Error("This property does not exist.");
    }

    const dates: string[] = [];
    let cDate = startDate;
    while (endDate.diff(cDate, "days").days >= 0) {
      dates.push(cDate.toSQLDate());
      cDate = cDate.plus({ days: 1 });
    }

    await db.insert(s.specialDates).values(
      dates.map((date) => ({
        id: randomUUID(),
        propertyId: propertyId,
        price: price,
        date,
        createdBy: userId,
        updatedBy: userId,
      }))
    );
  }

  /**
   *  Retrieves all blocked dates for a property within a specified month and year.
   */
  static async getBlockedDates(
    propertyId: string,
    month: number,
    year: number
  ): Promise<BlockedDate[]> {
    const date = DateTime.fromObject({ month, year });
    if (!date.isValid) throw new Error("Invalid date.");
    const startDate = date.startOf("month").toSQLDate();
    const endDate = date.endOf("month").toSQLDate();

    const res = await db
      .selectDistinctOn([s.blockedDates.blockedDate], blockedDateFields)
      .from(s.blockedDates)
      .leftJoin(s.properties, eq(s.properties.id, s.blockedDates.propertyId))
      .where(
        and(
          eq(s.blockedDates.propertyId, propertyId),
          lte(blockedDateFields.blockedDate, endDate),
          gte(s.blockedDates.blockedDate, startDate)
        )
      );

    return res;
  }

  /**
   * Blocks a range of dates for a given property.
   */
  static async blockDates(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    userId: string
  ) {
    console.log("start date", _startDate)
    console.log("end date", _endDate)
    // console.log("********* property.Controller->blockDatesDb->ENTRING FN")
    const propertyExists = await this.hasPropertyAccess(propertyId, userId);
    if (!propertyExists) {
      throw new Error("This property does not exist.");
    }
    // console.log("********* property.Controller->blockDatesDb->IN FN after propertyaccess")

    const startDate = _startDate && DateTime.fromSQL(_startDate);
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : startDate;

    // Input Check
    if (!startDate) throw new Error("Invalid start date.");
    if (!endDate) throw new Error("Invalid end date.");
    if (!startDate.isValid || !endDate.isValid)
      throw new Error("Invalid dates.");
    let days = endDate.diff(startDate, "days").days;
    if (days < 0) throw new Error("Invalid date range.");

    const dates = Array.from({ length: days + 1 }).map((_, i) =>
      startDate.plus({ days: i }).toSQLDate()
    );
    // console.log("********* property.Controller->blockDatesDb->IN FN dbintercation begin")
    await db.insert(s.blockedDates).values(
      dates.map((d) => ({
        propertyId,
        blockedDate: d,
        createdBy: userId,
        updatedBy: userId,
        // adminCreatedBy: null,
        // adminUpdatedBy: null,
      }))
    );
    // console.log("********* property.Controller->blockDatesDb->IN FN after dbinteraction")
  }

  /**
   * UnBlocks a range of dates for a given property.
   */
  static async unblockDates(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    userId: string
  ) {
    const propertyExists = this.hasPropertyAccess(propertyId, userId);
    if (!propertyExists) {
      throw new Error("This property does not exist.");
    }
    const startDate = _startDate && DateTime.fromSQL(_startDate);
    const endDate = _endDate ? DateTime.fromSQL(_endDate) : startDate;

    // Input Check
    if (!startDate) throw new Error("Invalid start date.");
    if (!endDate) throw new Error("Invalid end date.");
    if (!startDate.isValid || !endDate.isValid)
      throw new Error("Invalid dates.");
    let days = endDate.diff(startDate, "days").days;
    if (days < 0) throw new Error("Invalid date range.");

    await db
      .delete(s.blockedDates)
      .where(
        and(
          eq(s.blockedDates.propertyId, propertyId),
          lte(s.blockedDates.blockedDate, endDate.toSQLDate()),
          gte(s.blockedDates.blockedDate, startDate.toSQLDate())
        )
      );
  }

  /**
  * Returns the status and price information for each day of a given month for a property.
  * Combines custom pricing, default pricing, blocked dates, and bookings to build a detailed view
  * of each date in the specified month, returning whether the date is blocked, booked, or idle, 
  * along with the computed price.
   */
  // need to check depend on booking 
  static async getDateStatus(
    propertyId: string,
    year: number,
    month: number,
    userId: string
  ): Promise<DateInfo[]> {
    const date = DateTime.fromObject({ year, month });
    // const defaultPricing = await this.getOnePropertyRole(propertyId, userId);
    const defaultPricing = await this.getOnePropertyById(propertyId);
    const bookings = await BookingService.getBookingWithinDates(
      date.startOf("month").toSQLDate(),
      date.endOf("month").toSQLDate(),
      defaultPricing.role,
      defaultPricing.id,
      userId
    );

    if (!date.isValid) {
      throw new Error(`Cannot create month ${month} of year ${year}`);
    }
    const dateArray = [...Array(date.daysInMonth).keys()];

    const blockedDateArray = (async () => {
      const blockedDates = [...dateArray].map((_) => false);
      await this.getBlockedDates(propertyId, month, year).then((res) =>
        res.forEach(({ blockedDate }) => {
          const dt = DateTime.fromSQL(blockedDate);
          if (dt.isValid) {
            blockedDates[dt.day - 1] = true;
          }
        })
      );
      return blockedDates;
    })();

    const bookingsArray: boolean[] = dateArray.map((i) => false);
    for (let i = 0; i < bookings.length; i++) {
      const b = bookings[i];
      const checkinDate = DateTime.fromSQL(b!.checkinDate);
      const checkoutDate = DateTime.fromSQL(b!.checkoutDate);

      let duration = checkoutDate.diff(checkinDate, "days").days;
      let cDate = checkinDate.startOf("day");
      while (duration > 0 && checkoutDate.diff(cDate, "days").days >= 1) {
        if (
          cDate.month === month &&
          cDate.year === year &&
          cDate.day < bookingsArray.length
        ) {
          bookingsArray[cDate.day - 1] = true;
        }
        duration--;
        cDate = cDate.plus({ days: 1 });
      }
    }

    // console.log(bookingsArray);

    const priceArray: Promise<{ price: number | null }[]> = (async () => {
      const customPrices = await this.getCustomPricing(
        propertyId,
        month,
        year
      );

      return dateArray.map((_, index) => {
        const day = index + 1;
        // CALCULATING PRICE
        const date = DateTime.fromObject({ year, month, day }).startOf("day");
        if (!date.isValid) {
          throw new Error(`Invalid Date ${year}/${month}/${day}`);
        }

        // Checking Custom Pricing first
        for (let i = customPrices.length - 1; i >= 0; i--) {
          let cp = customPrices[i];
          const dateRangeStart = DateTime.fromSQL(cp!.date);
          const dateRangeEnd = DateTime.fromSQL(cp!.date);
          if (!dateRangeStart.isValid || !dateRangeEnd.isValid) {
            continue; // Skip invalid custom pricing dates
          }
          const dateAfterDateRangeStart = date.diff(
            dateRangeStart,
            "days"
          ).days;
          const dateBeforeDateRangeEnd = dateRangeEnd.diff(date, "days").days;

          if (dateAfterDateRangeStart >= 0 && dateBeforeDateRangeEnd >= 0) {
            return { price: cp!.price || 0 };
          }
        }

        // Use default pricing if no custom pricing found
        if (defaultPricing.daywisePrice) {
          // Day-wise pricing (Monday, Tuesday, etc.)
          let dayPrice: number | null = null;

          if (date.weekday === 1) dayPrice = defaultPricing.mondayPrice;
          else if (date.weekday === 2) dayPrice = defaultPricing.tuesdayPrice;
          else if (date.weekday === 3) dayPrice = defaultPricing.wednesdayPrice;
          else if (date.weekday === 4) dayPrice = defaultPricing.thursdayPrice;
          else if (date.weekday === 5) dayPrice = defaultPricing.fridayPrice;
          else if (date.weekday === 6) dayPrice = defaultPricing.saturdayPrice;
          else if (date.weekday === 7) dayPrice = defaultPricing.sundayPrice;

          return { price: dayPrice !== null && dayPrice !== undefined ? dayPrice : 0 };
        } else {
          // Weekend/Weekday pricing
          let dayPrice: number | null = null;

          if (date.weekday === 5 || date.weekday === 7) {
            // Friday & Sunday - weekend pricing
            dayPrice = defaultPricing.weekendPrice;
          } else if (date.weekday === 6) {
            // Saturday - special weekend pricing
            dayPrice = defaultPricing.weekendSaturdayPrice || defaultPricing.weekendPrice;
          } else {
            // Monday to Thursday - weekday pricing
            dayPrice = defaultPricing.weekdayPrice;
          }

          return { price: dayPrice !== null && dayPrice !== undefined ? dayPrice : 0 };
        }
      });
    })();

    return await Promise.all([blockedDateArray, priceArray]).then(
      ([bArray, pArray]): DateInfo[] => {
        return pArray.map((p, i) => ({
          ...p,
          status: bArray[i]
            ? DateState.BLOCKED
            : bookingsArray[i]
              ? DateState.BOOKED
              : DateState.IDLE,
        }));
      }
    );
  }

  /**
   *  Retrieves all bank details associated with a given user.
   */
  static async getBankDetails(userId: string) {
    const res = await db
      .select(_bankFields)
      .from(s.bankDetails)
      .where(eq(s.bankDetails.userId, userId));
    return res;
  }

  /**
   * Saves the bank details for a given user.
   */
  static async saveBankDetails(data: BankDetail[], userId: string): Promise<BankDetail[]> {
    data.forEach((b) => {
      if (!b.bankAccountHolderName)
        throw new Error("Invalid Account holder name.");
      if (!b.bankAccountNumber) throw new Error("Invalid Account number.");
      if (!b.bankName) throw new Error("Invalid Bank name.");
      if (!b.bankIfsc) throw new Error("Invalid IFSC code.");
      // if (!b.bankNickname) throw new Error("Invalid nickname.");
    });

    const values = data.map((d) => ({
      userId: userId,
      accountHolderName: d.bankAccountHolderName as string,
      bankName: d.bankName as string,
      accountNumber: d.bankAccountNumber as string,
      ifscCode: d.bankIfsc as string,
    }));


    const res = await db.transaction(async (tx) => {
      await tx.delete(s.bankDetails).where(eq(s.bankDetails.userId, userId));
      if (data.length === 0) {
        return [];
      }
      return tx.insert(s.bankDetails).values(values).returning(_bankFields);
    });

    return res;
  }

  /**
   * Retrieves all owners associated with a given property.
   */
  static async getPropertyOwners(propertyId: string): Promise<UserData[]> {
    const owners = await db
      .select(userFields)
      .from(s.users)
      .leftJoin(s.ownersOnProperties, eq(s.ownersOnProperties.ownerId, s.users.id))
      .where(eq(s.ownersOnProperties.propertyId, propertyId));

    return owners;
  }

  /**
   * Add new owners for a given property.
   */
  static async addPropertyOwner(
    propertyId: string,
    _ownerPhoneNumber: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Only owners can perform this action.");
    }

    const ownerPhoneNumber = _ownerPhoneNumber.trim();
    if (ownerPhoneNumber.length !== 10) {
      throw new Error("Invalid Phone number.");
    }

    let user = await db
      .select({ id: s.users.id })
      .from(s.users)
      .where(eq(s.users.mobileNumber, ownerPhoneNumber))
      .limit(1);
    if (user.length === 0) {
      user = await db
        .insert(s.users)
        .values({
          mobileNumber: ownerPhoneNumber,
          createdBy: userId,
          updatedBy: userId
        })
        .returning({ id: s.users.id });
    }

    if (user.length === 0) {
      throw new Error("Failed to find user.");
    }

    const alreadyOwner = await db
      .select({ id: s.ownersOnProperties.ownerId })
      .from(s.ownersOnProperties)
      .where(
        and(
          eq(s.ownersOnProperties.propertyId, propertyId),
          eq(s.ownersOnProperties.ownerId, user[0]!.id)
        )
      );

    if (alreadyOwner.length > 0) {
      throw new Error("User is alerady a owner.");
    }

    await db
      .insert(s.ownersOnProperties)
      .values({
        propertyId,
        ownerId: user[0]!.id,
        createdBy: userId,
        updatedBy: userId
      });

    return await this.getPropertyOwners(propertyId);
  }

  /**
   * Removes an existing owner from a property
   */
  static async removePropertyOwner(
    propertyId: string,
    ownerId: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Only owners can perform this action.");
    }

    if (userId === ownerId) {
      throw new Error("You cannot remove yourself as a owner.");
    }

    const owners = await this.getPropertyOwners(propertyId);
    if (owners.length === 1) {
      throw new Error("Property must have atleast 1 owner.");
    }

    const res = await db
      .delete(s.ownersOnProperties)
      .where(
        and(
          eq(s.ownersOnProperties.ownerId, ownerId),
          eq(s.ownersOnProperties.propertyId, propertyId)
        )
      )
      .returning({ id: s.ownersOnProperties.ownerId });
    if (res.length === 0) {
      throw new Error("User is not a owner.");
    }

    return owners.filter((x) => x.id !== ownerId);
  }

  /**
   * Retrieves all Manaagers associated with a given property.
   */
  static async getPropertyManagers(propertyId: string): Promise<UserData[]> {
    const managers = await db
      .select(userFields)
      .from(s.users)
      .leftJoin(
        s.managersOnProperties,
        eq(s.managersOnProperties.managerId, s.users.id)
      )
      .where(eq(s.managersOnProperties.propertyId, propertyId));

    return managers;
  }

  /**
   * Add new manager for a given property.
   */
  static async addPropertyManager(
    propertyId: string,
    _managerPhoneNumber: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Only owners can perform this action.");
    }

    const managerPhoneNumber = _managerPhoneNumber.trim();
    if (managerPhoneNumber.length !== 10) {
      throw new Error("Invalid Phone number.");
    }

    let user = await db
      .select({ id: s.users.id })
      .from(s.users)
      .where(eq(s.users.mobileNumber, managerPhoneNumber))
      .limit(1);
    if (user.length === 0) {
      user = await db
        .insert(s.users)
        .values({
          mobileNumber: managerPhoneNumber,
          createdBy: userId,
          updatedBy: userId
        })
        .returning({ id: s.users.id });
    }

    if (user.length === 0) {
      throw new Error("Failed to find user.");
    }

    const alreadyManager = await db
      .select({ id: s.managersOnProperties.managerId })
      .from(s.managersOnProperties)
      .where(
        and(
          eq(s.managersOnProperties.propertyId, propertyId),
          eq(s.managersOnProperties.managerId, user[0]!.id)
        )
      );

    if (alreadyManager.length > 0) {
      throw new Error("User is already a manager.");
    }

    await db
      .insert(s.managersOnProperties)
      .values({
        propertyId,
        managerId: user[0]!.id,
        createdBy: userId,
        updatedBy: userId
      });

    return await this.getPropertyManagers(propertyId);
  }

  /**
   * Removes an existing manager from a property
   */
  static async removePropertyManager(
    propertyId: string,
    managerId: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Only owners can perform this action.");
    }

    const res = await db
      .delete(s.managersOnProperties)
      .where(
        and(
          eq(s.managersOnProperties.managerId, managerId),
          eq(s.managersOnProperties.propertyId, propertyId)
        )
      )
      .returning({ id: s.managersOnProperties.managerId });
    if (res.length === 0) {
      throw new Error("User is not a manager.");
    }

    return this.getPropertyManagers(propertyId);
  }

  /**
   * Retrieves all Caretakers associated with a given property.
   */
  static async getPropertyCaretakers(propertyId: string): Promise<UserData[]> {
    const caretakers = await db
      .select(userFields)
      .from(s.users)
      .leftJoin(
        s.caretakersOnProperties,
        eq(s.caretakersOnProperties.caretakerId, s.users.id)
      )
      .where(eq(s.caretakersOnProperties.propertyId, propertyId));

    return caretakers;
  }

  /**
   *  Add new caretaker for a given property.
   */
  static async addPropertyCaretaker(
    propertyId: string,
    _caretakerPhoneNumber: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Not Authorized.");
    }

    const caretakerPhoneNumber = _caretakerPhoneNumber.trim();
    if (caretakerPhoneNumber.length !== 10) {
      throw new Error("Invalid Phone number.");
    }

    let user = await db
      .select({ id: s.users.id })
      .from(s.users)
      .where(eq(s.users.mobileNumber, caretakerPhoneNumber))
      .limit(1);
    if (user.length === 0) {
      user = await db
        .insert(s.users)
        .values({
          mobileNumber: caretakerPhoneNumber,
          createdBy: userId,
          updatedBy: userId
        })
        .returning({ id: s.users.id });
    }

    if (user.length === 0) {
      throw new Error("Failed to find user.");
    }

    const alreadyCaretaker = await db
      .select({ id: s.caretakersOnProperties.caretakerId })
      .from(s.caretakersOnProperties)
      .where(
        and(
          eq(s.caretakersOnProperties.propertyId, propertyId),
          eq(s.caretakersOnProperties.caretakerId, user[0]!.id)
        )
      );

    if (alreadyCaretaker.length > 0) {
      throw new Error("User is already a caretaker.");
    }

    await db
      .insert(s.caretakersOnProperties)
      .values({
        propertyId,
        caretakerId: user[0]!.id,
        createdBy: userId,
        updatedBy: userId
      });

    return await this.getPropertyCaretakers(propertyId);
  }

  /**
   * Removes an existing caretaker from a property
   */
  static async removePropertyCaretaker(
    propertyId: string,
    caretakerId: string,
    userId: string
  ): Promise<UserData[]> {
    const isOwner = await this.isOwner(propertyId, userId);
    if (!isOwner) {
      throw new Error("Only owners can perform this action.");
    }

    const res = await db
      .delete(s.caretakersOnProperties)
      .where(
        and(
          eq(s.caretakersOnProperties.caretakerId, caretakerId),
          eq(s.caretakersOnProperties.propertyId, propertyId)
        )
      )
      .returning({ id: s.caretakersOnProperties.caretakerId });
    if (res.length === 0) {
      throw new Error("User is not a caretaker.");
    }

    return this.getPropertyCaretakers(propertyId);
  }

  /**
   * validates input property data
   */
  // can be removed later
  static async validateProperty(
    data: Omit<_PropertyData, "id">
  ): Promise<Omit<_PropertyData, "id">> {
    // Basic property details validation
    if (!data.propertyName?.trim()) {
      throw new Error("Property name is required");
    }
    if (!data.propertyCode?.trim()) {
      throw new Error("Property code is required");
    }

    // Guest count validation
    if (data.baseGuestCount !== null) {
      if (data.baseGuestCount < 1) {
        throw new Error("Base guest count must be at least 1");
      }
      if (
        data.maxGuestCount !== null &&
        data.baseGuestCount > data.maxGuestCount
      ) {
        throw new Error(
          "Base guest count cannot be greater than max guest count"
        );
      }
    }
    if (data.maxGuestCount !== null && data.maxGuestCount < 1) {
      throw new Error("Maximum guest count must be at least 1");
    }

    // Price validation helper
    const validatePrice = (price: number | null, field: string) => {
      if (price !== null && price < 0) {
        throw new Error(`${field} cannot be negative`);
      }
    };

    // Extra guest charge validation helper
    const validateExtraGuestCharges = (
      adultCharge: number | null,
      childCharge: number | null,
      infantCharge: number | null,
      baseCount: number | null,
      prefix: string
    ) => {
      validatePrice(adultCharge, `${prefix} adult extra guest charge`);
      validatePrice(childCharge, `${prefix} child extra guest charge`);
      validatePrice(infantCharge, `${prefix} infant extra guest charge`);
      if (baseCount !== null && baseCount < 0) {
        throw new Error(`${prefix} base guest count cannot be negative`);
      }
    };

    // Validate weekday pricing
    if (data.weekdayPrice !== null) {
      validatePrice(data.weekdayPrice, "Weekday price");
      validateExtraGuestCharges(
        data.weekdayAdultExtraGuestCharge,
        data.weekdayChildExtraGuestCharge,
        data.weekdayInfantExtraGuestCharge,
        data.weekdayBaseGuestCount,
        "Weekday"
      );
      validatePrice(data.weekdayDiscount, "Weekday discount");
    }

    // Validate weekend pricing
    if (data.weekendPrice !== null) {
      validatePrice(data.weekendPrice, "Weekend price");
      validateExtraGuestCharges(
        data.weekendAdultExtraGuestCharge,
        data.weekendChildExtraGuestCharge,
        data.weekendInfantExtraGuestCharge,
        data.weekendBaseGuestCount,
        "Weekend"
      );
      validatePrice(data.weekendDiscount, "Weekend discount");
    }

    // Validate Saturday specific pricing
    if (data.weekendSaturdayPrice !== null) {
      validatePrice(data.weekendSaturdayPrice, "Saturday price");
      validateExtraGuestCharges(
        data.weekendSaturdayAdultExtraGuestCharge,
        data.weekendSaturdayChildExtraGuestCharge,
        data.weekendSaturdayInfantExtraGuestCharge,
        data.weekendSaturdayBaseGuestCount,
        "Saturday"
      );
      validatePrice(data.weekendSaturdayDiscount, "Saturday discount");
    }

    // Validate day-wise pricing
    if (data.daywisePrice) {
      const days = [
        { price: data.mondayPrice, name: "Monday", key: "monday" },
        { price: data.tuesdayPrice, name: "Tuesday", key: "tuesday" },
        { price: data.wednesdayPrice, name: "Wednesday", key: "wednesday" },
        { price: data.thursdayPrice, name: "Thursday", key: "thursday" },
        { price: data.fridayPrice, name: "Friday", key: "friday" },
        { price: data.saturdayPrice, name: "Saturday", key: "saturday" },
        { price: data.sundayPrice, name: "Sunday", key: "sunday" },
      ] as const;

      days.forEach((day) => {
        if (day.price !== null) {
          validatePrice(day.price, `${day.name} price`);
          validateExtraGuestCharges(
            data[`${day.key}AdultExtraGuestCharge`],
            data[`${day.key}ChildExtraGuestCharge`],
            data[`${day.key}InfantExtraGuestCharge`],
            data[`${day.key}BaseGuestCount`],
            day.name
          );
          validatePrice(data[`${day.key}Discount`], `${day.name} discount`);
        }
      });
    }

    // Room details validation
    const validateRoomCount = (count: number | null, field: string) => {
      if (count !== null && count < 0) {
        throw new Error(`${field} cannot be negative`);
      }
    };

    validateRoomCount(data.bedroomCount, "Bedroom count");
    validateRoomCount(data.bathroomCount, "Bathroom count");
    validateRoomCount(data.doubleBedCount, "Double bed count");
    validateRoomCount(data.singleBedCount, "Single bed count");
    validateRoomCount(data.mattressCount, "Mattress count");

    // Booking defaults validation
    if (data.defaultGstPercentage !== null) {
      if (data.defaultGstPercentage < 0 || data.defaultGstPercentage > 100) {
        throw new Error("GST percentage must be between 0 and 100");
      }
    }

    // Time format validation
    const checkinTime = data.checkinTime && DateTime.fromSQL(data.checkinTime);
    const checkoutTime =
      data.checkoutTime && DateTime.fromSQL(data.checkoutTime);
    if (checkinTime && !checkinTime.isValid) {
      throw new Error("Check-in time invalid.");
    }
    if (checkoutTime && !checkoutTime.isValid) {
      throw new Error("Check-out time must be in HH:mm format");
    }

    // Amenities and Activities validation
    // if (data.amenities) {
    //   if (!Array.isArray(data.amenities)) {
    //     throw new Error("Amenities must be an array");
    //   }
    //   data.amenities.forEach((amenity) => {
    //     if (!amenity.id || !amenity.amenity) {
    //       throw new Error("Invalid amenity data");
    //     }
    //   });
    // }

    // if (data.activities) {
    //   if (!Array.isArray(data.activities)) {
    //     throw new Error("Activities must be an array");
    //   }
    //   data.activities.forEach((activity) => {
    //     if (!activity.id || !activity.activity) {
    //       throw new Error("Invalid activity data");
    //     }
    //   });
    // }

    return {
      propertyName: data.propertyName,
      propertyCode: data.propertyCode,
      baseGuestCount: data.baseGuestCount,
      maxGuestCount: data.maxGuestCount,
      weekdayPrice: data.weekdayPrice,
      weekdayAdultExtraGuestCharge: data.weekdayAdultExtraGuestCharge,
      weekdayChildExtraGuestCharge: data.weekdayChildExtraGuestCharge,
      weekdayInfantExtraGuestCharge: data.weekdayInfantExtraGuestCharge,
      weekdayBaseGuestCount: data.weekdayBaseGuestCount,
      weekdayDiscount: data.weekdayDiscount,
      weekendPrice: data.weekendPrice,
      weekendAdultExtraGuestCharge: data.weekendAdultExtraGuestCharge,
      weekendChildExtraGuestCharge: data.weekendChildExtraGuestCharge,
      weekendInfantExtraGuestCharge: data.weekendInfantExtraGuestCharge,
      weekendBaseGuestCount: data.weekendBaseGuestCount,
      weekendDiscount: data.weekendDiscount,
      weekendSaturdayPrice: data.weekendSaturdayPrice,
      weekendSaturdayAdultExtraGuestCharge:
        data.weekendSaturdayAdultExtraGuestCharge,
      weekendSaturdayChildExtraGuestCharge:
        data.weekendSaturdayChildExtraGuestCharge,
      weekendSaturdayInfantExtraGuestCharge:
        data.weekendSaturdayInfantExtraGuestCharge,
      weekendSaturdayBaseGuestCount: data.weekendSaturdayBaseGuestCount,
      weekendSaturdayDiscount: data.weekendSaturdayDiscount,
      mondayPrice: data.mondayPrice,
      mondayAdultExtraGuestCharge: data.mondayAdultExtraGuestCharge,
      mondayChildExtraGuestCharge: data.mondayChildExtraGuestCharge,
      mondayInfantExtraGuestCharge: data.mondayInfantExtraGuestCharge,
      mondayBaseGuestCount: data.mondayBaseGuestCount,
      mondayDiscount: data.mondayDiscount,
      tuesdayPrice: data.tuesdayPrice,
      tuesdayAdultExtraGuestCharge: data.tuesdayAdultExtraGuestCharge,
      tuesdayChildExtraGuestCharge: data.tuesdayChildExtraGuestCharge,
      tuesdayInfantExtraGuestCharge: data.tuesdayInfantExtraGuestCharge,
      tuesdayBaseGuestCount: data.tuesdayBaseGuestCount,
      tuesdayDiscount: data.tuesdayDiscount,
      wednesdayPrice: data.wednesdayPrice,
      wednesdayAdultExtraGuestCharge: data.wednesdayAdultExtraGuestCharge,
      wednesdayChildExtraGuestCharge: data.wednesdayChildExtraGuestCharge,
      wednesdayInfantExtraGuestCharge: data.wednesdayInfantExtraGuestCharge,
      wednesdayBaseGuestCount: data.wednesdayBaseGuestCount,
      wednesdayDiscount: data.wednesdayDiscount,
      thursdayPrice: data.thursdayPrice,
      thursdayAdultExtraGuestCharge: data.thursdayAdultExtraGuestCharge,
      thursdayChildExtraGuestCharge: data.thursdayChildExtraGuestCharge,
      thursdayInfantExtraGuestCharge: data.thursdayInfantExtraGuestCharge,
      thursdayBaseGuestCount: data.thursdayBaseGuestCount,
      thursdayDiscount: data.thursdayDiscount,
      fridayPrice: data.fridayPrice,
      fridayAdultExtraGuestCharge: data.fridayAdultExtraGuestCharge,
      fridayChildExtraGuestCharge: data.fridayChildExtraGuestCharge,
      fridayInfantExtraGuestCharge: data.fridayInfantExtraGuestCharge,
      fridayBaseGuestCount: data.fridayBaseGuestCount,
      fridayDiscount: data.fridayDiscount,
      saturdayPrice: data.saturdayPrice,
      saturdayAdultExtraGuestCharge: data.saturdayAdultExtraGuestCharge,
      saturdayChildExtraGuestCharge: data.saturdayChildExtraGuestCharge,
      saturdayInfantExtraGuestCharge: data.saturdayInfantExtraGuestCharge,
      saturdayBaseGuestCount: data.saturdayBaseGuestCount,
      saturdayDiscount: data.saturdayDiscount,
      sundayPrice: data.sundayPrice,
      sundayAdultExtraGuestCharge: data.sundayAdultExtraGuestCharge,
      sundayChildExtraGuestCharge: data.sundayChildExtraGuestCharge,
      sundayInfantExtraGuestCharge: data.sundayInfantExtraGuestCharge,
      sundayBaseGuestCount: data.sundayBaseGuestCount,
      sundayDiscount: data.sundayDiscount,
      daywisePrice: data.daywisePrice,
      isDisabled: data.isDisabled,
      bedroomCount: data.bedroomCount,
      bathroomCount: data.bathroomCount,
      doubleBedCount: data.doubleBedCount,
      singleBedCount: data.singleBedCount,
      mattressCount: data.mattressCount,
      bookingType: data.bookingType,
      defaultGstPercentage: data.defaultGstPercentage,
      checkinTime: data.checkinTime,
      checkoutTime: data.checkoutTime,
      latitude: data.latitude,
      // longtitude: data.longtitude,
      longitude: data.longitude,
      mapLink: data.mapLink,
      address: data.address,
      areaId: data.areaId,
      cityId: data.cityId,
      stateId: data.stateId,
      pincode: data.pincode,
      propertyTypeId: data.propertyTypeId,
      // amenities: data.amenities,
      // activities: data.activities,
    };
  }

  /**
   * Create a new property type
   */
  static async createPropertyType(name: string, userId: string) {
    if (!name || name.trim().length === 0) {
      throw new Error("Please enter valid name.");
    }

    try {
      const result = await db.insertAsAdmin(userId, s.propertyTypes, {
        name: name.trim(),
      });

      if (!result.length) {
        throw new Error("Failed to create property type");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Update an existing property type
   */
  static async updatePropertyType(id: string, name: string, userId: string) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!name || name.trim().length === 0) {
      throw new Error("Please enter valid name.");
    }

    try {
      const result = await db.updateAsAdmin(
        userId,
        s.propertyTypes,
        { name: name.trim() },
        eq(s.propertyTypes.id, id)
      );

      if (result.length === 0) {
        throw new Error("Property type not found.");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Delete a property type
   */
  static async deletePropertyType(id: string, userId: string) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    try {
      const result = await db.deleteAsAdmin(
        userId,
        s.propertyTypes,
        eq(s.propertyTypes.id, id)
      );

      if (result.length === 0) {
        throw new Error("Property type not found.");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Get all property types
   */
  static async getAllPropertyTypes() {
    try {
      const result = await db
        .select(propertyTypeFields)
        .from(s.propertyTypes)
        .orderBy(s.propertyTypes.name);

      return result;
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Get property type by ID
   */
  static async getPropertyTypeById(id: string) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    try {
      const [result] = await db
        .select(propertyTypeFields)
        .from(s.propertyTypes)
        .where(eq(s.propertyTypes.id, id))
        .limit(1);

      return result || null;
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }
}

export default PropertyService;
