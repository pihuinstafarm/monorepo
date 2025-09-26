"use server";

import { isAdmin } from "@/utils/admin-only";
import {
  parsePropertyFormData,
  parseSpecialDates,
  parseString,
} from "@/utils/server-utils";
import {
  GalleryData,
  PropertyFormData,
  ServerActionResult,
  ServerSearchResult,
} from "@/utils/types";
import PropertyService, { CreatePropertyInput, UpdatePropertyInput } from "@repo/services/property-service";
import { revalidatePath } from "next/cache";

interface ParsedGalleryResult {
  data: GalleryData[];
  error: string | null;
}

interface ParsedAmenityResult {
  data: Array<{ id: string; name: string }>;
  error: string | null;
}

interface ParsedActivityResult {
  data: Array<{ id: string; name: string }>;
  error: string | null;
}

// Helper function to convert null to undefined
const nullToUndefined = <T>(value: T | null): T | undefined => {
  return value === null ? undefined : value;
};

const parseGalleries = (formData: FormData): ParsedGalleryResult => {
  try {
    const galleriesString = formData.get("galleries")?.toString();
    if (!galleriesString) return { data: [], error: null };

    const galleries = JSON.parse(galleriesString) as GalleryData[];

    const validGalleries = galleries.filter((g: GalleryData) => {
      const hasValidUrl = (g.photoUrl && g.photoUrl.trim() !== "" && !g.photoUrl.startsWith('blob:')) ||
                          (g.rawUrl && g.rawUrl.trim() !== "" && !g.rawUrl.startsWith('blob:'));

      return hasValidUrl;
    }).map(g => ({
      ...g,
      altText: g.altText || g.fileName || '',
      caption: g.fileName || g.selectedFile?.name || '',
    }));

    return { data: validGalleries, error: null };
  } catch (error) {
    console.error('Error parsing galleries:', error);
    return { data: [], error: "Invalid gallery data" };
  }
};

const parseAmenities = (formData: FormData): ParsedAmenityResult => {
  try {
    const amenitiesString = formData.get("amenities")?.toString();
    if (!amenitiesString) return { data: [], error: null };

    const amenities = JSON.parse(amenitiesString);
    const validAmenities = amenities.filter((a: any) =>
      a.name && a.name.trim() !== ""
    );
    return { data: validAmenities, error: null };
  } catch (error) {
    return { data: [], error: "Invalid amenities data" };
  }
};

const parseActivities = (formData: FormData): ParsedActivityResult => {
  try {
    const activitiesString = formData.get("activities")?.toString();
    if (!activitiesString) return { data: [], error: null };

    const activities = JSON.parse(activitiesString);
    const validActivities = activities.filter((a: any) =>
      a.name && a.name.trim() !== ""
    );
    return { data: validActivities, error: null };
  } catch (error) {
    return { data: [], error: "Invalid activities data" };
  }
};

const mapGalleryToService = (galleries: GalleryData[]) => {
  return galleries.map((g) => ({
    photoUrl: g.photoUrl || '', // Main display URL (instafarm watermarked if hasWatermark is true)
    rawUrl: g.rawUrl || g.photoUrl || '', // Original URL
    listingUrl: g.listingUrl || g.photoUrl || '', // Listing watermarked URL
    altText: g.altText || '',
    caption: g.caption || g.fileName || '', 
    fileName: g.fileName || '',
    isFeatured: g.isFeatured || false,
    isCover: g.isCover || false,
    sortOrder: g.sortOrder || 0,
    key: g.key || 'general',
    hasWatermark: g.hasWatermark || false,
  }));
};

export const createProperty = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      return { error: "Unauthorized" };
    }

    const adminId = admin.id;
    const formData_parsed: PropertyFormData = parsePropertyFormData(formData);
    const galleriesData = parseGalleries(formData);
    const ownersData = JSON.parse(formData.get("owners")?.toString() || "[]");
    const managersData = JSON.parse(formData.get("managers")?.toString() || "[]");
    const caretakersData = JSON.parse(formData.get("caretakers")?.toString() || "[]");
    const safetyHygieneData = JSON.parse(formData.get("safetyHygiene")?.toString() || "[]");
    const discountPlansData = JSON.parse(formData.get("discountPlans")?.toString() || "[]");
    const cancellationPlansData = JSON.parse(formData.get("cancellationPlans")?.toString() || "[]");
    const amenitiesData = parseAmenities(formData);
    const activitiesData = parseActivities(formData);
    const specialDatesData = parseSpecialDates(formData);

    if (galleriesData.error) {
      throw new Error(galleriesData.error);
    }

    if (amenitiesData.error) {
      throw new Error(amenitiesData.error);
    }

    if (activitiesData.error) {
      throw new Error(activitiesData.error);
    }

    if (specialDatesData.error) {
      throw new Error(specialDatesData.error);
    }

    const propertyInput: CreatePropertyInput = {
      // ... all your existing propertyInput mapping stays the same ...
      // Convert all null values to undefined for compatibility
      propertyName: formData_parsed.propertyName,
      heading: formData_parsed.propertyName || "",
      propertyCode: formData_parsed.propertyCode,
      propertyCodeName: nullToUndefined(formData_parsed.propertyCodeName),
      allowCallBooking: false,
      allowOnlineBooking: true,
      allowEnquiry: nullToUndefined(formData_parsed.allowEnquiry),
      commissionPercentage: formData_parsed.commissionPercentage || 0,
      securityDeposit: nullToUndefined(formData_parsed.securityDeposit),
      
      // Weekday pricing
      weekdayPrice: nullToUndefined(formData_parsed.weekdayPrice),
      weekdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.weekdayAdultExtraGuestCharge),
      weekdayChildExtraGuestCharge: nullToUndefined(formData_parsed.weekdayChildExtraGuestCharge),
      weekdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.weekdayInfantExtraGuestCharge),
      weekdayBaseGuestCount: nullToUndefined(formData_parsed.weekdayBaseGuestCount),
      weekdayDiscount: nullToUndefined(formData_parsed.weekdayDiscount),
      
      // Weekend pricing
      weekendPrice: nullToUndefined(formData_parsed.weekendPrice),
      weekendAdultExtraGuestCharge: nullToUndefined(formData_parsed.weekendAdultExtraGuestCharge),
      weekendChildExtraGuestCharge: nullToUndefined(formData_parsed.weekendChildExtraGuestCharge),
      weekendInfantExtraGuestCharge: nullToUndefined(formData_parsed.weekendInfantExtraGuestCharge),
      weekendBaseGuestCount: nullToUndefined(formData_parsed.weekendBaseGuestCount),
      weekendDiscount: nullToUndefined(formData_parsed.weekendDiscount),
      
      // Day-wise pricing
      daywisePrice: nullToUndefined(formData_parsed.daywisePrice),
      mondayPrice: nullToUndefined(formData_parsed.mondayPrice),
      mondayAdultExtraGuestCharge: nullToUndefined(formData_parsed.mondayAdultExtraGuestCharge),
      mondayChildExtraGuestCharge: nullToUndefined(formData_parsed.mondayChildExtraGuestCharge),
      mondayInfantExtraGuestCharge: nullToUndefined(formData_parsed.mondayInfantExtraGuestCharge),
      mondayBaseGuestCount: nullToUndefined(formData_parsed.mondayBaseGuestCount),
      mondayDiscount: nullToUndefined(formData_parsed.mondayDiscount),
      
      tuesdayPrice: nullToUndefined(formData_parsed.tuesdayPrice),
      tuesdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayAdultExtraGuestCharge),
      tuesdayChildExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayChildExtraGuestCharge),
      tuesdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayInfantExtraGuestCharge),
      tuesdayBaseGuestCount: nullToUndefined(formData_parsed.tuesdayBaseGuestCount),
      tuesdayDiscount: nullToUndefined(formData_parsed.tuesdayDiscount),
      
      wednesdayPrice: nullToUndefined(formData_parsed.wednesdayPrice),
      wednesdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayAdultExtraGuestCharge),
      wednesdayChildExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayChildExtraGuestCharge),
      wednesdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayInfantExtraGuestCharge),
      wednesdayBaseGuestCount: nullToUndefined(formData_parsed.wednesdayBaseGuestCount),
      wednesdayDiscount: nullToUndefined(formData_parsed.wednesdayDiscount),
      
      thursdayPrice: nullToUndefined(formData_parsed.thursdayPrice),
      thursdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.thursdayAdultExtraGuestCharge),
      thursdayChildExtraGuestCharge: nullToUndefined(formData_parsed.thursdayChildExtraGuestCharge),
      thursdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.thursdayInfantExtraGuestCharge),
      thursdayBaseGuestCount: nullToUndefined(formData_parsed.thursdayBaseGuestCount),
      thursdayDiscount: nullToUndefined(formData_parsed.thursdayDiscount),
      
      fridayPrice: nullToUndefined(formData_parsed.fridayPrice),
      fridayAdultExtraGuestCharge: nullToUndefined(formData_parsed.fridayAdultExtraGuestCharge),
      fridayChildExtraGuestCharge: nullToUndefined(formData_parsed.fridayChildExtraGuestCharge),
      fridayInfantExtraGuestCharge: nullToUndefined(formData_parsed.fridayInfantExtraGuestCharge),
      fridayBaseGuestCount: nullToUndefined(formData_parsed.fridayBaseGuestCount),
      fridayDiscount: nullToUndefined(formData_parsed.fridayDiscount),
      
      saturdayPrice: nullToUndefined(formData_parsed.saturdayPrice),
      saturdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.saturdayAdultExtraGuestCharge),
      saturdayChildExtraGuestCharge: nullToUndefined(formData_parsed.saturdayChildExtraGuestCharge),
      saturdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.saturdayInfantExtraGuestCharge),
      saturdayBaseGuestCount: nullToUndefined(formData_parsed.saturdayBaseGuestCount),
      saturdayDiscount: nullToUndefined(formData_parsed.saturdayDiscount),
      
      sundayPrice: nullToUndefined(formData_parsed.sundayPrice),
      sundayAdultExtraGuestCharge: nullToUndefined(formData_parsed.sundayAdultExtraGuestCharge),
      sundayChildExtraGuestCharge: nullToUndefined(formData_parsed.sundayChildExtraGuestCharge),
      sundayInfantExtraGuestCharge: nullToUndefined(formData_parsed.sundayInfantExtraGuestCharge),
      sundayBaseGuestCount: nullToUndefined(formData_parsed.sundayBaseGuestCount),
      sundayDiscount: nullToUndefined(formData_parsed.sundayDiscount),
      
      // Property details
      bedroomCount: nullToUndefined(formData_parsed.bedroomCount),
      bathroomCount: nullToUndefined(formData_parsed.bathroomCount),
      doubleBedCount: nullToUndefined(formData_parsed.doubleBedCount),
      singleBedCount: nullToUndefined(formData_parsed.singleBedCount),
      mattressCount: nullToUndefined(formData_parsed.mattressCount),
      baseGuestCount: nullToUndefined(formData_parsed.baseGuestCount),
      maxGuestCount: nullToUndefined(formData_parsed.maxGuestCount),
      bookingType: nullToUndefined(formData_parsed.bookingType),
      defaultGstPercentage: nullToUndefined(formData_parsed.defaultGstPercentage),
      checkinTime: nullToUndefined(formData_parsed.checkinTime),
      checkoutTime: nullToUndefined(formData_parsed.checkoutTime),
      
      // Location
      latitude: nullToUndefined(formData_parsed.latitude),
      longitude: nullToUndefined(formData_parsed.longitude),
      mapLink: nullToUndefined(formData_parsed.mapLink),
      address: nullToUndefined(formData_parsed.address),
      areaId: nullToUndefined(formData_parsed.areaId),
      cityId: nullToUndefined(formData_parsed.cityId),
      stateId: nullToUndefined(formData_parsed.stateId),
      pincode: nullToUndefined(formData_parsed.pincode),
      propertyTypeId: nullToUndefined(formData_parsed.propertyTypeId),
      slug: nullToUndefined(formData_parsed.slug),
      showOnInstafarms: nullToUndefined(formData_parsed.showOnInstafarms),
      isDisabled: nullToUndefined(formData_parsed.isDisabled),
      
      // External sync
      jarvisSyncPropertyId: nullToUndefined(formData_parsed.jarvisSyncPropertyId),
      
      meta: {},
      
      // Map relationships
      amenities: amenitiesData.data.map((a) => ({ id: a.id })),
      activities: activitiesData.data.map((a) => ({ id: a.id })),
      safetyHygiene: safetyHygieneData.map((sh: { id: string }) => ({ id: sh.id })),
      
      // Map special dates with null to undefined conversion
      specialDates: specialDatesData.data?.map((sd) => ({
        date: sd.date,
        price: nullToUndefined(sd.price),
        adultExtraGuestCharge: nullToUndefined(sd.adultExtraGuestCharge),
        childExtraGuestCharge: nullToUndefined(sd.childExtraGuestCharge),
        infantExtraGuestCharge: nullToUndefined(sd.infantExtraGuestCharge),
        baseGuestCount: nullToUndefined(sd.baseGuestCount),
        discount: nullToUndefined(sd.discount),
      })) || [],
      
      // Map single relationships
      owner: ownersData.length > 0 ? { id: ownersData[0].id } : undefined,
      manager: managersData.length > 0 ? { id: managersData[0].id } : undefined,
      caretaker: caretakersData.length > 0 ? { id: caretakersData[0].id } : undefined,
      
      // Map discount and cancellation plans
      discountPlan: discountPlansData.length > 0 ? { id: discountPlansData[0].id } : undefined,
      shortTermCancellationPlan: cancellationPlansData.length > 0 ? { id: cancellationPlansData[0].id } : undefined,
      longTermCancellationPlan: cancellationPlansData.length > 1 ? { id: cancellationPlansData[1].id } : undefined,
      
      // Map gallery with proper schema mapping
      gallery: mapGalleryToService(galleriesData.data),
    };

    // Pass isAdmin: true flag to service
    await PropertyService.createProperty(propertyInput, adminId, true);

    revalidatePath("/admin");
    return { success: "Created new property." };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editProperty = async (
  propertyId: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const adminId = admin.id;

    if (!propertyId) {
      throw new Error("Invalid id.");
    }

    const formData_parsed: PropertyFormData = parsePropertyFormData(formData);
    const specialDatesData = parseSpecialDates(formData);
    const galleriesData = parseGalleries(formData);
    const ownersData = JSON.parse(formData.get("owners")?.toString() || "[]");
    const managersData = JSON.parse(formData.get("managers")?.toString() || "[]");
    const caretakersData = JSON.parse(formData.get("caretakers")?.toString() || "[]");
    const safetyHygieneData = JSON.parse(formData.get("safetyHygiene")?.toString() || "[]");
    const discountPlansData = JSON.parse(formData.get("discountPlans")?.toString() || "[]");
    const cancellationPlansData = JSON.parse(formData.get("cancellationPlans")?.toString() || "[]");
    const amenitiesData = parseAmenities(formData);
    const activitiesData = parseActivities(formData);

    if (specialDatesData.error) {
      throw new Error(specialDatesData.error);
    }
    if (galleriesData.error) {
      throw new Error(galleriesData.error);
    }
    if (amenitiesData.error) {
      throw new Error(amenitiesData.error);
    }
    if (activitiesData.error) {
      throw new Error(activitiesData.error);
    }

    const updateInput: UpdatePropertyInput = {
      // Same mapping as create but for update...
      // All the same properties as in createProperty
      propertyName: formData_parsed.propertyName,
      heading: formData_parsed.propertyName || "",
      propertyCode: formData_parsed.propertyCode,
      propertyCodeName: nullToUndefined(formData_parsed.propertyCodeName),
      allowCallBooking: false,
      allowOnlineBooking: true,
      allowEnquiry: nullToUndefined(formData_parsed.allowEnquiry),
      commissionPercentage: formData_parsed.commissionPercentage || 0,
      securityDeposit: nullToUndefined(formData_parsed.securityDeposit),
      
      // Weekday pricing
      weekdayPrice: nullToUndefined(formData_parsed.weekdayPrice),
      weekdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.weekdayAdultExtraGuestCharge),
      weekdayChildExtraGuestCharge: nullToUndefined(formData_parsed.weekdayChildExtraGuestCharge),
      weekdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.weekdayInfantExtraGuestCharge),
      weekdayBaseGuestCount: nullToUndefined(formData_parsed.weekdayBaseGuestCount),
      weekdayDiscount: nullToUndefined(formData_parsed.weekdayDiscount),
      
      // Weekend pricing
      weekendPrice: nullToUndefined(formData_parsed.weekendPrice),
      weekendAdultExtraGuestCharge: nullToUndefined(formData_parsed.weekendAdultExtraGuestCharge),
      weekendChildExtraGuestCharge: nullToUndefined(formData_parsed.weekendChildExtraGuestCharge),
      weekendInfantExtraGuestCharge: nullToUndefined(formData_parsed.weekendInfantExtraGuestCharge),
      weekendBaseGuestCount: nullToUndefined(formData_parsed.weekendBaseGuestCount),
      weekendDiscount: nullToUndefined(formData_parsed.weekendDiscount),
      
      // Day-wise pricing
      daywisePrice: nullToUndefined(formData_parsed.daywisePrice),
      mondayPrice: nullToUndefined(formData_parsed.mondayPrice),
      mondayAdultExtraGuestCharge: nullToUndefined(formData_parsed.mondayAdultExtraGuestCharge),
      mondayChildExtraGuestCharge: nullToUndefined(formData_parsed.mondayChildExtraGuestCharge),
      mondayInfantExtraGuestCharge: nullToUndefined(formData_parsed.mondayInfantExtraGuestCharge),
      mondayBaseGuestCount: nullToUndefined(formData_parsed.mondayBaseGuestCount),
      mondayDiscount: nullToUndefined(formData_parsed.mondayDiscount),
      
      tuesdayPrice: nullToUndefined(formData_parsed.tuesdayPrice),
      tuesdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayAdultExtraGuestCharge),
      tuesdayChildExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayChildExtraGuestCharge),
      tuesdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.tuesdayInfantExtraGuestCharge),
      tuesdayBaseGuestCount: nullToUndefined(formData_parsed.tuesdayBaseGuestCount),
      tuesdayDiscount: nullToUndefined(formData_parsed.tuesdayDiscount),
      
      wednesdayPrice: nullToUndefined(formData_parsed.wednesdayPrice),
      wednesdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayAdultExtraGuestCharge),
      wednesdayChildExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayChildExtraGuestCharge),
      wednesdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.wednesdayInfantExtraGuestCharge),
      wednesdayBaseGuestCount: nullToUndefined(formData_parsed.wednesdayBaseGuestCount),
      wednesdayDiscount: nullToUndefined(formData_parsed.wednesdayDiscount),
      
      thursdayPrice: nullToUndefined(formData_parsed.thursdayPrice),
      thursdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.thursdayAdultExtraGuestCharge),
      thursdayChildExtraGuestCharge: nullToUndefined(formData_parsed.thursdayChildExtraGuestCharge),
      thursdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.thursdayInfantExtraGuestCharge),
      thursdayBaseGuestCount: nullToUndefined(formData_parsed.thursdayBaseGuestCount),
      thursdayDiscount: nullToUndefined(formData_parsed.thursdayDiscount),
      
      fridayPrice: nullToUndefined(formData_parsed.fridayPrice),
      fridayAdultExtraGuestCharge: nullToUndefined(formData_parsed.fridayAdultExtraGuestCharge),
      fridayChildExtraGuestCharge: nullToUndefined(formData_parsed.fridayChildExtraGuestCharge),
      fridayInfantExtraGuestCharge: nullToUndefined(formData_parsed.fridayInfantExtraGuestCharge),
      fridayBaseGuestCount: nullToUndefined(formData_parsed.fridayBaseGuestCount),
      fridayDiscount: nullToUndefined(formData_parsed.fridayDiscount),
      
      saturdayPrice: nullToUndefined(formData_parsed.saturdayPrice),
      saturdayAdultExtraGuestCharge: nullToUndefined(formData_parsed.saturdayAdultExtraGuestCharge),
      saturdayChildExtraGuestCharge: nullToUndefined(formData_parsed.saturdayChildExtraGuestCharge),
      saturdayInfantExtraGuestCharge: nullToUndefined(formData_parsed.saturdayInfantExtraGuestCharge),
      saturdayBaseGuestCount: nullToUndefined(formData_parsed.saturdayBaseGuestCount),
      saturdayDiscount: nullToUndefined(formData_parsed.saturdayDiscount),
      
      sundayPrice: nullToUndefined(formData_parsed.sundayPrice),
      sundayAdultExtraGuestCharge: nullToUndefined(formData_parsed.sundayAdultExtraGuestCharge),
      sundayChildExtraGuestCharge: nullToUndefined(formData_parsed.sundayChildExtraGuestCharge),
      sundayInfantExtraGuestCharge: nullToUndefined(formData_parsed.sundayInfantExtraGuestCharge),
      sundayBaseGuestCount: nullToUndefined(formData_parsed.sundayBaseGuestCount),
      sundayDiscount: nullToUndefined(formData_parsed.sundayDiscount),
      
      // Property details
      bedroomCount: nullToUndefined(formData_parsed.bedroomCount),
      bathroomCount: nullToUndefined(formData_parsed.bathroomCount),
      doubleBedCount: nullToUndefined(formData_parsed.doubleBedCount),
      singleBedCount: nullToUndefined(formData_parsed.singleBedCount),
      mattressCount: nullToUndefined(formData_parsed.mattressCount),
      baseGuestCount: nullToUndefined(formData_parsed.baseGuestCount),
      maxGuestCount: nullToUndefined(formData_parsed.maxGuestCount),
      bookingType: nullToUndefined(formData_parsed.bookingType),
      defaultGstPercentage: nullToUndefined(formData_parsed.defaultGstPercentage),
      checkinTime: nullToUndefined(formData_parsed.checkinTime),
      checkoutTime: nullToUndefined(formData_parsed.checkoutTime),
      
      // Location
      latitude: nullToUndefined(formData_parsed.latitude),
      longitude: nullToUndefined(formData_parsed.longitude),
      mapLink: nullToUndefined(formData_parsed.mapLink),
      address: nullToUndefined(formData_parsed.address),
      areaId: nullToUndefined(formData_parsed.areaId),
      cityId: nullToUndefined(formData_parsed.cityId),
      stateId: nullToUndefined(formData_parsed.stateId),
      pincode: nullToUndefined(formData_parsed.pincode),
      propertyTypeId: nullToUndefined(formData_parsed.propertyTypeId),
      slug: nullToUndefined(formData_parsed.slug),
      showOnInstafarms: nullToUndefined(formData_parsed.showOnInstafarms),
      isDisabled: nullToUndefined(formData_parsed.isDisabled),
      
      // External sync
      jarvisSyncPropertyId: nullToUndefined(formData_parsed.jarvisSyncPropertyId),
      
      meta: {},
      
      // Map relationships
      amenities: amenitiesData.data.map((a) => ({ id: a.id })),
      activities: activitiesData.data.map((a) => ({ id: a.id })),
      safetyHygiene: safetyHygieneData.map((sh: { id: string }) => ({ id: sh.id })),
      
      // Map special dates with null to undefined conversion
      specialDates: specialDatesData.data?.map((sd) => ({
        date: sd.date,
        price: nullToUndefined(sd.price),
        adultExtraGuestCharge: nullToUndefined(sd.adultExtraGuestCharge),
        childExtraGuestCharge: nullToUndefined(sd.childExtraGuestCharge),
        infantExtraGuestCharge: nullToUndefined(sd.infantExtraGuestCharge),
        baseGuestCount: nullToUndefined(sd.baseGuestCount),
        discount: nullToUndefined(sd.discount),
      })) || [],
      
      // Map single relationships
      owner: ownersData.length > 0 ? { id: ownersData[0].id } : undefined,
      manager: managersData.length > 0 ? { id: managersData[0].id } : undefined,
      caretaker: caretakersData.length > 0 ? { id: caretakersData[0].id } : undefined,
      
      // Map discount and cancellation plans
      discountPlan: discountPlansData.length > 0 ? { id: discountPlansData[0].id } : undefined,
      shortTermCancellationPlan: cancellationPlansData.length > 0 ? { id: cancellationPlansData[0].id } : undefined,
      longTermCancellationPlan: cancellationPlansData.length > 1 ? { id: cancellationPlansData[1].id } : undefined,
      
      // Map gallery with proper schema mapping
      gallery: mapGalleryToService(galleriesData.data),
    };

    // Pass isAdmin: true flag to service
    await PropertyService.updateProperty(propertyId, updateInput, adminId, true);

    revalidatePath("/admin");
    return { success: "Saved Property data." };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteProperty = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const adminId = admin.id;

    if (!id) {
      throw new Error("Invalid id.");
    }

    // Pass isAdmin: true flag to service
    await PropertyService.deleteProperty(id, adminId, true);

    revalidatePath("/admin");
    return { success: "Property deleted successfully." };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const getPropertyById = async (
  id: string,
): Promise<ServerSearchResult<any>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const result = await PropertyService.getPropertyById(id);
    
    if (!result) {
      throw new Error("Property not found");
    }

    return { data: result };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const searchProperty = async (
  formData: FormData,
): Promise<ServerSearchResult<any[]>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const searchKeys = ["Property Name", "Property Code"] as const;
    const searchKey = searchKeys.find(
      (x) => x === formData.get("searchKey")?.toString(),
    );
    const searchValue = parseString(formData.get("searchValue")?.toString());

    if (!searchValue) {
      return { data: [] };
    }

    if (!searchKey) {
      throw new Error("Invalid search key.");
    }

    // Convert search key to format expected by PropertyService
    const searchBy = searchKey === "Property Name" ? "propertyName" : "propertyCode";
    
    const result = await PropertyService.paginateProperties({
      perPage: 5,
      searchBy: searchBy,
      searchKey: searchValue.toLowerCase(),
    });

    return { data: result.data };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};