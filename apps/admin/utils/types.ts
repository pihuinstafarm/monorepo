import {
  activities,
  admins,
  amenities,
  areas,
  bookings,
  cities,
  properties,
  propertyTypes,
  states,
  timestamps,
  users,
} from "@repo/db/schema";

export const roleOptions = ["Owner", "Manager", "Caretaker"] as const;
export const webhookStatusOptions = ["PENDING", "PROCESSED"] as const;
export const genderOptions = ["Male", "Female", "Other"] as const; // Added "Other"
export const refundStatusOptions = ["Pending", "Completed"] as const;
export const cancellationTypeOptions = ["Online", "Offline"] as const;
export const bookingTypeOptions = ["Online", "Offline"] as const;
export const transactionTypeOptions = ["Credit", "Debit"] as const;
export const paymentTypeOptions = ["Security Deposit", "Rent"] as const;
export const paymentModeOptions = ["Cash", "Online"] as const;

export interface ServerActionResult {
  success?: string;
  error?: string;
  status?: number;
}

export interface ServerSearchResult<T> {
  data?: T;
  error?: string;
  status?: number;
}

export interface ServerPageProps {
  params: Promise<{ [key: string]: string | string[] | undefined }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export type TimestampKeys = keyof typeof timestamps;

export type Admin = Omit<typeof admins.$inferSelect, TimestampKeys>;

export type Activity = Omit<typeof activities.$inferSelect, TimestampKeys>;

export type Amenity = Omit<typeof amenities.$inferSelect, TimestampKeys>;

export type _Area = Omit<typeof areas.$inferSelect, TimestampKeys>;

export type Area = _Area & {
  stateId: string | null;
  city: {
    id: string;
    city: string;
  } | null;
  state: {
    id: string;
    state: string;
  } | null;
};

export type _City = Omit<typeof cities.$inferSelect, TimestampKeys>;

// Updated City type to match the query structure
export type City = _City & {
  state: {
    id: string;
    state: string;
  } | null;
};

export type _PropertyBase = Omit<typeof properties.$inferSelect, TimestampKeys> & {
  description: string | null;
  securityDeposit: number;
  longitude: string | null;
  homeRulesTruths: any;
};

export type _PropertyDB = _PropertyBase;

export type Property = _PropertyDB & {
  area: {
    id: string;
    area: string;
  } | null;
  city: {
    id: string;
    city: string;
  } | null;
  state: {
    id: string;
    state: string;
  } | null;
  amenities?: AmenityData[];
  activities?: ActivityData[];
  galleries?: GalleryData[];
  safetyHygiene?: SafetyHygiene[];
};

export type PropertyFormData = Omit<
  _PropertyBase,
  | "heading"
  | "allowCallBooking"
  | "adminCreatedBy"
  | "adminUpdatedBy"
  | "createdBy"
  | "updatedBy"
  | "isPaid"
  | "isDeleted"
  | "isVerified"
  | "propertyDescription"
  | "id"
>;

export type PropertyCreateData = Omit<
  _PropertyBase,
  | "adminCreatedBy"
  | "adminUpdatedBy"
  | "createdBy"
  | "updatedBy"
  | "id"
> & {
  propertyCodeName: string | null;
  allowOnlineBooking: boolean;
  commissionPercentage: number;
  faqs: any[];
  meta: Record<string, any>;
  
  // Add relationship fields to match PropertyService interface
  amenities?: Array<{ id: string }>;
  activities?: Array<{ id: string }>;
  safetyHygiene?: Array<{ id: string }>;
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
  gallery?: Array<{
    id?: string;
    url: string;
    name?: string;
    order?: number;
    altText?: string;
    cover?: number;
    waterMarked?: boolean;
    tag?: string;
  }>;
  bookedDates?: string[];
  spaces?: Array<{
    id: string;
    name: string;
    photo: string;
    title: string;
    description: string;
  }>;
};

// Update PropertyUpdateData to match UpdatePropertyInput interface
export type PropertyUpdateData = Partial<PropertyCreateData>;

export interface PropertyServiceResult {
  id: string;
  propertyName: string | null;
  propertyCode: string | null;
  heading: string | null;
  allowCallBooking: boolean | null;
  allowEnquiry: boolean | null;
  allowOnlineBooking: boolean | null;
  commissionPercentage: number | null;
  securityDeposit: number | null;
  
  // Pricing fields
  weekdayPrice: number | null;
  weekdayAdultExtraGuestCharge: number | null;
  weekdayChildExtraGuestCharge: number | null;
  weekdayInfantExtraGuestCharge: number | null;
  weekdayBaseGuestCount: number | null;
  weekdayDiscount: number | null;
  
  weekendPrice: number | null;
  weekendAdultExtraGuestCharge: number | null;
  weekendChildExtraGuestCharge: number | null;
  weekendInfantExtraGuestCharge: number | null;
  weekendBaseGuestCount: number | null;
  weekendDiscount: number | null;
  
  // Day-wise pricing
  daywisePrice: boolean | null;
  mondayPrice: number | null;
  mondayAdultExtraGuestCharge: number | null;
  mondayChildExtraGuestCharge: number | null;
  mondayInfantExtraGuestCharge: number | null;
  mondayBaseGuestCount: number | null;
  mondayDiscount: number | null;
  
  tuesdayPrice: number | null;
  tuesdayAdultExtraGuestCharge: number | null;
  tuesdayChildExtraGuestCharge: number | null;
  tuesdayInfantExtraGuestCharge: number | null;
  tuesdayBaseGuestCount: number | null;
  tuesdayDiscount: number | null;
  
  wednesdayPrice: number | null;
  wednesdayAdultExtraGuestCharge: number | null;
  wednesdayChildExtraGuestCharge: number | null;
  wednesdayInfantExtraGuestCharge: number | null;
  wednesdayBaseGuestCount: number | null;
  wednesdayDiscount: number | null;
  
  thursdayPrice: number | null;
  thursdayAdultExtraGuestCharge: number | null;
  thursdayChildExtraGuestCharge: number | null;
  thursdayInfantExtraGuestCharge: number | null;
  thursdayBaseGuestCount: number | null;
  thursdayDiscount: number | null;
  
  fridayPrice: number | null;
  fridayAdultExtraGuestCharge: number | null;
  fridayChildExtraGuestCharge: number | null;
  fridayInfantExtraGuestCharge: number | null;
  fridayBaseGuestCount: number | null;
  fridayDiscount: number | null;
  
  saturdayPrice: number | null;
  saturdayAdultExtraGuestCharge: number | null;
  saturdayChildExtraGuestCharge: number | null;
  saturdayInfantExtraGuestCharge: number | null;
  saturdayBaseGuestCount: number | null;
  saturdayDiscount: number | null;
  
  sundayPrice: number | null;
  sundayAdultExtraGuestCharge: number | null;
  sundayChildExtraGuestCharge: number | null;
  sundayInfantExtraGuestCharge: number | null;
  sundayBaseGuestCount: number | null;
  sundayDiscount: number | null;
  
  // Property details
  bedroomCount: number | null;
  bathroomCount: number | null;
  doubleBedCount: number | null;
  singleBedCount: number | null;
  mattressCount: number | null;
  baseGuestCount: number | null;
  maxGuestCount: number | null;
  bookingType: string | null;
  defaultGstPercentage: number | null;
  checkinTime: string | null;
  checkoutTime: string | null;
  
  // Location
  latitude: string | null;
  longitude: string | null;
  mapLink: string | null;
  address: string | null;
  areaId: string | null;
  cityId: string | null;
  stateId: string | null;
  pincode: string | null;
  propertyTypeId: string | null;
  slug: string | null;
  showOnInstafarms: boolean | null;
  weight: number | null;
  isDisabled: boolean | null;
  
  // External sync
  jarvisSyncPropertyId: string | null;
  
  faqs: any;
  meta: Record<string, any>;
  
  // Additional fields that might be returned by PropertyService
  description?: string | null;
  propertyCodeName?: string | null;
  isPaid?: boolean | null;
  isDeleted?: boolean | null;
  isVerified?: boolean | null;
  propertyDescription?: string | null;
  homeRulesTruths?: any;
}

// Helper type for form data parsing
export interface ParsedRelationshipData {
  amenities: Array<{ id: string; name: string }>;
  activities: Array<{ id: string; name: string }>;
  safetyHygiene: Array<{ id: string }>;
  galleries: GalleryData[];
  owners: Array<{ id: string }>;
  managers: Array<{ id: string }>;
  caretakers: Array<{ id: string }>;
  discountPlans: Array<{ id: string }>;
  cancellationPlans: Array<{ id: string }>;
}

export type _Property = PropertyCreateData & {
  amenities?: AmenityData[];
  activities?: ActivityData[];
};

export type PropertyType = typeof propertyTypes.$inferSelect;

export type State = Omit<typeof states.$inferSelect, TimestampKeys>;

export type UserRole = (typeof roleOptions)[number];

export type User = Omit<typeof users.$inferSelect, TimestampKeys>;

export type Gender = (typeof genderOptions)[number]; // Now includes "Other"
export type RefundStatus = (typeof refundStatusOptions)[number];
export type CancellationType = (typeof cancellationTypeOptions)[number];
export type BookingType = (typeof bookingTypeOptions)[number];

export type _BookingData = Omit<typeof bookings.$inferSelect, TimestampKeys>;

export type BookingData = _BookingData & {
  property: {
    id: string | null;
    propertyName: string | null;
    propertyCode: string | null;
    bedroomCount: number | null;
    bathroomCount: number | null;
    doubleBedCount: number | null;
    singleBedCount: number | null;
    mattressCount: number | null;
    baseGuestCount: number | null;
    maxGuestCount: number | null;
    defaultGstPercentage: number | null;
    checkinTime: string | null;
    checkoutTime: string | null;
  } | null;
  cancellation: _CancellationData | null;
  customer: CustomerData | null;
  bookingCreator: User | null;
  remarks?: string | null;
  notes?: string | null;
};

export type TransactionType = (typeof transactionTypeOptions)[number];
export type PaymentType = (typeof paymentTypeOptions)[number];
export type PaymentMode = (typeof paymentModeOptions)[number];

export interface _PaymentData extends Omit<BankDetail, "id"> {
  id: string;
  bookingId: string;
  transactionType: TransactionType;
  amount: number;
  paymentDate: string;
  referencePersonId: string | null;
  paymentType: PaymentType;
  paymentMode: PaymentMode;
}

export interface PaymentData extends _PaymentData {
  referencePerson: User | null;
}

export interface _CancellationData {
  id: string;
  bookingId: string;
  refundAmount: number;
  refundStatus: RefundStatus;
  cancellationType: CancellationType;
  referencePersonId: string | null;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface CancellationData extends _CancellationData {
  referencePerson: User;
}

export interface CustomerData {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  dob: string | null;
  mobileNumber: string;
  gender: Gender;
}

export interface AmenityData {
  id: string;
  name: string;
  weight: number | null;
  isPaid: boolean;
  isUSP: boolean;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
}

export interface ActivityData {
  id: string;
  name: string;
  weight: number | null;
  isPaid: boolean;
  isUSP: boolean;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
}

export interface PropertyTypeData {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
}

export interface Owner {
  propertyId: string;
  ownerId: string;
}

export interface Manager {
  propertyId: string;
  managerId: string;
}

export interface Caretaker {
  propertyId: string;
  caretakerId: string;
}

export interface SpecialDateData {
  id: string;
  date: string;
  price: number | null;
  adultExtraGuestCharge: number | null;
  childExtraGuestCharge: number | null;
  infantExtraGuestCharge: number | null;
  baseGuestCount: number | null;
  discount: number | null;
}

export interface BlockedDate {
  id: string;
  blockedDate: string;
}

export interface BankDetail {
  id: string;
  bankAccountNumber: string | null;
  bankName: string | null;
  bankAccountHolderName: string | null;
  bankIfsc: string | null;
  bankNickname: string | null;
}

export interface DateInfo {
  price: number | null;
  status: DateState;
}

export enum DateState {
  IDLE = "IDLE",
  BOOKED = "BOOKED",
  BLOCKED = "BLOCKED",
  HIDDEN = "HIDDEN",
  LOADING = "LOADING",
}

export type NewBookingData = Omit<_BookingData, "customerId"> & {
  customer: CustomerData | null;
  customerId: string | null;
  payments: _PaymentData[];
};

export type DefaultPricingData = Pick<
  _Property,
  | "weekdayPrice"
  | "weekdayBaseGuestCount"
  | "weekdayAdultExtraGuestCharge"
  | "weekdayChildExtraGuestCharge"
  | "weekdayInfantExtraGuestCharge"
  | "weekdayDiscount"
  | "weekendPrice"
  | "weekendBaseGuestCount"
  | "weekendAdultExtraGuestCharge"
  | "weekendChildExtraGuestCharge"
  | "weekendInfantExtraGuestCharge"
  | "weekendDiscount"
  | "weekendSaturdayPrice"
  | "weekendSaturdayBaseGuestCount"
  | "weekendSaturdayAdultExtraGuestCharge"
  | "weekendSaturdayChildExtraGuestCharge"
  | "weekendSaturdayInfantExtraGuestCharge"
  | "weekendSaturdayDiscount"
  | "mondayPrice"
  | "mondayBaseGuestCount"
  | "mondayAdultExtraGuestCharge"
  | "mondayChildExtraGuestCharge"
  | "mondayInfantExtraGuestCharge"
  | "mondayDiscount"
  | "tuesdayPrice"
  | "tuesdayBaseGuestCount"
  | "tuesdayAdultExtraGuestCharge"
  | "tuesdayChildExtraGuestCharge"
  | "tuesdayInfantExtraGuestCharge"
  | "tuesdayDiscount"
  | "wednesdayPrice"
  | "wednesdayBaseGuestCount"
  | "wednesdayAdultExtraGuestCharge"
  | "wednesdayChildExtraGuestCharge"
  | "wednesdayInfantExtraGuestCharge"
  | "wednesdayDiscount"
  | "thursdayPrice"
  | "thursdayBaseGuestCount"
  | "thursdayAdultExtraGuestCharge"
  | "thursdayChildExtraGuestCharge"
  | "thursdayInfantExtraGuestCharge"
  | "thursdayDiscount"
  | "fridayPrice"
  | "fridayBaseGuestCount"
  | "fridayAdultExtraGuestCharge"
  | "fridayChildExtraGuestCharge"
  | "fridayInfantExtraGuestCharge"
  | "fridayDiscount"
  | "saturdayPrice"
  | "saturdayBaseGuestCount"
  | "saturdayAdultExtraGuestCharge"
  | "saturdayChildExtraGuestCharge"
  | "saturdayInfantExtraGuestCharge"
  | "saturdayDiscount"
  | "sundayPrice"
  | "sundayBaseGuestCount"
  | "sundayAdultExtraGuestCharge"
  | "sundayChildExtraGuestCharge"
  | "sundayInfantExtraGuestCharge"
  | "sundayDiscount"
  | "daywisePrice"
>;

export type PropertyDataWithRole = Property & { role: UserRole };

export type RawAreaData = {
  areas: {
    id: string;
    area: string;
    cityId: string | null;
    stateId: string | null;
    adminCreatedBy: string;
    adminUpdatedBy: string;
    weight: string;
    featured: boolean;
    slug: string | null;
    faqs: any;
    meta: any;
    areaInfo: any;
  };
  cities: {
    id: string;
    city: string;
  } | null;
  states: {
    id: string;
    state: string;
  } | null;
};

export const transformRawAreaToArea = (rawData: RawAreaData): Area => ({
  id: rawData.areas.id,
  area: rawData.areas.area,
  cityId: rawData.areas.cityId,
  stateId: rawData.areas.stateId,
  adminCreatedBy: rawData.areas.adminCreatedBy,
  adminUpdatedBy: rawData.areas.adminUpdatedBy,
  weight: rawData.areas.weight,
  featured: rawData.areas.featured,
  slug: rawData.areas.slug,
  faqs: rawData.areas.faqs,
  meta: rawData.areas.meta,
  areaInfo: rawData.areas.areaInfo,
  city: rawData.cities ? {
    id: rawData.cities.id,
    city: rawData.cities.city,
  } : null,
  state: rawData.states ? {
    id: rawData.states.id,
    state: rawData.states.state,
  } : null,
});

// Add types for the query results based on field structures
export type CityQueryResult = {
  id: string;
  city: string;
  stateId: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
  weight: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  state: {
    id: string;
    state: string;
  } | null;
};

export type AreaQueryResult = {
  areas: {
    id: string;
    area: string;
    cityId: string;
    stateId: string;
    adminCreatedBy: string;
    adminUpdatedBy: string;
    weight: string;
    featured: boolean;
  };
  cities: {
    id: string;
    city: string;
  } | null;
  states: {
    id: string;
    state: string;
  } | null;
};

export type StateFieldSelection = {
  id: string;
  state: string;
};

export type CityFieldSelection = {
  id: string;
  city: string;
  stateId: string;
};

export type AreaFieldSelection = {
  id: string;
  area: string;
  cityId: string | null;
  city: {
    id: string;
    city: string;
  } | null;
  state: {
    id: string;
    state: string;
  } | null;
};

export interface SafetyHygiene {
  id: string;
  name: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
  safetyHygieneId?: string
}

export interface GalleryData {
  id: string;
  photoUrl: string;         // Main display URL (instafarm watermarked if hasWatermark)
  rawUrl?: string | null;   // Original URL
  listingUrl?: string | null; // Listing watermarked URL  
  altText?: string | null;
  caption?: string | null;
  fileName?: string | null;
  isFeatured?: boolean | null;
  isCover?: boolean | null;
  sortOrder?: number | null;
  key: string;
  firebasePath?: string;
  rawFirebasePath?: string | null;
  listingFirebasePath?: string | null;
  hasWatermark?: boolean;
  createdAt?: string;
  updatedAt?: string;
  adminCreatedBy?: string | null;
  adminUpdatedBy?: string | null;
  selectedFile?: File;
  previewUrl?: string;
}

export interface SafetyHygieneData {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
  safetyHygieneId?: string
}

export interface Coupon {
  id: string;
  name: string;
  code: string;
  discountPercentage: string | null;
  flatDiscount: number | null;
  minBookingAmount: number;
  maxDiscountAmount: number;
  applicableDays: string[] | null;
  isActive: boolean | null;
  maxUses: number;
  usedCount: number;
  createdAt: string;
  updatedAt: string;
}

export type DiscountPlan = {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DiscountPlanValue = {
  id: string;
  discountPlanId: string;
  minDays: number;
  discountPercentage: string | null;
  flatDiscount: number | null;
  createdAt: string;
  updatedAt: string;
};

export type DiscountPlanWithValues = DiscountPlan & {
  values: DiscountPlanValue[];
};

export type CancellationPlan = {
  id: string;
  name: string;
  isActive: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export type CancellationPercentage = {
  id: string;
  cancellationPlanId: string;
  percentage: string;
  days: number;
  lessThan: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export type CancellationPlanWithPercentages = CancellationPlan & {
  percentages: CancellationPercentage[];
};

export interface CMS {
  id: string;
  title: string;
  heading: string;
  subHeading?: string | null;
  content: string;
  photo?: string | null;
  isActive?: boolean | null;
  meta?: {
    metaTitle: string;
    metaDescription: string;
    metaUrl: string;
    metaImage: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Carousel {
  id: string;
  heading: string;
  subHeading?: string | null;
  weight?: number | null;
  slug?: string | null;
  property?: string | null;
  desktopBannerUrl?: string | null;
  mobileBannerUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tag {
  id: string;
  name: string;
  color?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string | null;
  heading?: string | null;
  slug?: string | null;
  weight: number;
  hpc?: number | null;
  logo?: string | null;
  altText?: string | null;
  isActive: boolean;
  meta?: {
    metaTitle?: string;
    metaDescription?: string;
    metaUrl?: string;
    metaImage?: string;
  } | null;
  faqs?: Array<{
    question: string;
    answer: string;
    isActive: boolean;
    weight: number;
  }> | null;
  info?: Array<{
    title: string;
    content: string;
    sectionType?: string;
    isPublished: boolean;
  }> | null;
  propertyIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CollectionProperty {
  collectionId: string;
  propertyId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  weight: number | null;
  createdAt: string;
  updatedAt: string;
}

export type CancelledBookingQueryResult = BookingData & {
  refundStatus: RefundStatus | null;
  refundAmount: number | null;
  cancellationType: CancellationType | null;
};

export type CancellationFormData = {
  refundAmount: number;
  refundStatus: RefundStatus;
  cancellationType: CancellationType;
  referencePersonId: string;
};

export type AreaWithLocation = {
  id: string;
  area: string;
  cityId: string | null;
  city: {
    id: string;
    city: string;
  } | null;
  state: {
    id: string;
    state: string;
  } | null;
};

export interface UserCreateData {
  firstName: string | null;
  lastName?: string | null;
  mobileNumber: string | null;
  whatsappNumber?: string | null;
  email: string | null;
}

export interface UserUpdateData {
  firstName?: string | null;
  lastName?: string | null;
  mobileNumber?: string | null;
  whatsappNumber?: string | null;
  email?: string | null;
}

export type UserSearchKey = "Name" | "Email" | "Mobile";