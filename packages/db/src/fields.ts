import {
  activities,
  admins,
  amenities,
  areas,
  bankDetails,
  blockedDates,
  bookings,
  cancellationPercentages,
  cancellationPlans,
  cancellations,
  carousel,
  cities,
  cms,
  collectionProperties,
  collections,
  coupons,
  customers,
  discountPlans,
  discountPlansValues,
  enquiries,
  ezeeWebhookData,
  faqs,
  payments,
  properties,
  propertyTypes,
  safetyHygiene,
  specialDates,
  states,
  tags,
  users
} from "./schema.ts";

export const propertyTypeFields = {
  id: propertyTypes.id,
  name: propertyTypes.name,
  createdAt: propertyTypes.createdAt,
  updatedAt: propertyTypes.updatedAt,
  adminCreatedBy: propertyTypes.adminCreatedBy,
  adminUpdatedBy: propertyTypes.adminUpdatedBy,
};

export const _propertyFields = {
  id: properties.id,
  propertyName: properties.propertyName,
  heading: properties.heading,
  propertyCode: properties.propertyCode,
  propertyCodeName: properties.propertyCodeName,
  description: properties.description,
  allowCallBooking: properties.allowCallBooking,
  allowEnquiry: properties.allowEnquiry,
  allowOnlineBooking: properties.allowOnlineBooking,
  commissionPercentage: properties.commissionPercentage,
  securityDeposit: properties.securityDeposit,
  homeRulesTruths: properties.homeRulesTruths,

  weekdayPrice: properties.weekdayPrice,
  weekdayAdultExtraGuestCharge: properties.weekdayAdultExtraGuestCharge,
  weekdayChildExtraGuestCharge: properties.weekdayChildExtraGuestCharge,
  weekdayInfantExtraGuestCharge: properties.weekdayInfantExtraGuestCharge,
  weekdayBaseGuestCount: properties.weekdayBaseGuestCount,
  weekdayDiscount: properties.weekdayDiscount,

  weekendPrice: properties.weekendPrice,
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
  mondayAdultExtraGuestCharge: properties.mondayAdultExtraGuestCharge,
  mondayChildExtraGuestCharge: properties.mondayChildExtraGuestCharge,
  mondayInfantExtraGuestCharge: properties.mondayInfantExtraGuestCharge,
  mondayBaseGuestCount: properties.mondayBaseGuestCount,
  mondayDiscount: properties.mondayDiscount,

  tuesdayPrice: properties.tuesdayPrice,
  tuesdayAdultExtraGuestCharge: properties.tuesdayAdultExtraGuestCharge,
  tuesdayChildExtraGuestCharge: properties.tuesdayChildExtraGuestCharge,
  tuesdayInfantExtraGuestCharge: properties.tuesdayInfantExtraGuestCharge,
  tuesdayBaseGuestCount: properties.tuesdayBaseGuestCount,
  tuesdayDiscount: properties.tuesdayDiscount,

  wednesdayPrice: properties.wednesdayPrice,
  wednesdayAdultExtraGuestCharge: properties.wednesdayAdultExtraGuestCharge,
  wednesdayChildExtraGuestCharge: properties.wednesdayChildExtraGuestCharge,
  wednesdayInfantExtraGuestCharge: properties.wednesdayInfantExtraGuestCharge,
  wednesdayBaseGuestCount: properties.wednesdayBaseGuestCount,
  wednesdayDiscount: properties.wednesdayDiscount,

  thursdayPrice: properties.thursdayPrice,
  thursdayAdultExtraGuestCharge: properties.thursdayAdultExtraGuestCharge,
  thursdayChildExtraGuestCharge: properties.thursdayChildExtraGuestCharge,
  thursdayInfantExtraGuestCharge: properties.thursdayInfantExtraGuestCharge,
  thursdayBaseGuestCount: properties.thursdayBaseGuestCount,
  thursdayDiscount: properties.thursdayDiscount,

  fridayPrice: properties.fridayPrice,
  fridayAdultExtraGuestCharge: properties.fridayAdultExtraGuestCharge,
  fridayChildExtraGuestCharge: properties.fridayChildExtraGuestCharge,
  fridayInfantExtraGuestCharge: properties.fridayInfantExtraGuestCharge,
  fridayBaseGuestCount: properties.fridayBaseGuestCount,
  fridayDiscount: properties.fridayDiscount,

  saturdayPrice: properties.saturdayPrice,
  saturdayAdultExtraGuestCharge: properties.saturdayAdultExtraGuestCharge,
  saturdayChildExtraGuestCharge: properties.saturdayChildExtraGuestCharge,
  saturdayInfantExtraGuestCharge: properties.saturdayInfantExtraGuestCharge,
  saturdayBaseGuestCount: properties.saturdayBaseGuestCount,
  saturdayDiscount: properties.saturdayDiscount,

  sundayPrice: properties.sundayPrice,
  sundayAdultExtraGuestCharge: properties.sundayAdultExtraGuestCharge,
  sundayChildExtraGuestCharge: properties.sundayChildExtraGuestCharge,
  sundayInfantExtraGuestCharge: properties.sundayInfantExtraGuestCharge,
  sundayBaseGuestCount: properties.sundayBaseGuestCount,
  sundayDiscount: properties.sundayDiscount,

  daywisePrice: properties.daywisePrice,
  isDisabled: properties.isDisabled,
  bedroomCount: properties.bedroomCount,
  bathroomCount: properties.bathroomCount,
  doubleBedCount: properties.doubleBedCount,
  singleBedCount: properties.singleBedCount,
  mattressCount: properties.mattressCount,
  baseGuestCount: properties.baseGuestCount,
  maxGuestCount: properties.maxGuestCount,
  bookingType: properties.bookingType,
  defaultGstPercentage: properties.defaultGstPercentage,
  checkinTime: properties.checkinTime,
  checkoutTime: properties.checkoutTime,

  latitude: properties.latitude,
  longitude: properties.longitude, // FIX TYPO: was longtitude
  mapLink: properties.mapLink,

  address: properties.address,
  pincode: properties.pincode,
  propertyTypeId: properties.propertyTypeId,

  slug: properties.slug,
  showOnInstafarms: properties.showOnInstafarms,
  weight: properties.weight,
  jarvisSyncPropertyId: properties.jarvisSyncPropertyId,
  faqs: properties.faqs,
  meta: properties.meta,
  sections: properties.sections,

  // Reference fields
  areaId: properties.areaId,
  cityId: properties.cityId,
  stateId: properties.stateId,
  
  // Add missing timestamp and admin fields
  createdAt: properties.createdAt,
  updatedAt: properties.updatedAt,
  adminCreatedBy: properties.adminCreatedBy,
  adminUpdatedBy: properties.adminUpdatedBy,
  createdBy: properties.createdBy,
  updatedBy: properties.updatedBy,
};

export const propertyFields = {
  ..._propertyFields,
  area: {
    id: areas.id,
    area: areas.area,
  },
  city: {
    id: cities.id,
    city: cities.city,
  },
  state: {
    id: states.id,
    state: states.state,
  },
};

export const stateFields = {
  id: states.id,
  state: states.state,
  adminCreatedBy: states.adminCreatedBy,
  adminUpdatedBy: states.adminUpdatedBy,
  weight: states.weight,
  featured: states.featured,
  slug: states.slug,
  createdAt: states.createdAt,
  updatedAt: states.updatedAt,
};

export const _cityFields = {
  id: cities.id,
  city: cities.city,
  stateId: cities.stateId,
  // Add missing fields for _City type
  adminCreatedBy: cities.adminCreatedBy,
  adminUpdatedBy: cities.adminUpdatedBy,
  weight: cities.weight,
  featured: cities.featured,
  slug: cities.slug,
  createdAt: cities.createdAt,
  updatedAt: cities.updatedAt,
};

export const cityFields = {
  ..._cityFields,
  state: {
    id: states.id,
    state: states.state,
  },
};

export const _areaFields = {
  id: areas.id,
  area: areas.area,
  cityId: areas.cityId,
  areaInfo: areas.areaInfo,
  adminCreatedBy: areas.adminCreatedBy,
  adminUpdatedBy: areas.adminUpdatedBy,
  weight: areas.weight,
  featured: areas.featured,
  slug: areas.slug,
  faqs: areas.faqs,
  meta: areas.meta,
  createdAt: areas.createdAt,
  updatedAt: areas.updatedAt,
};

export const areaFields = {
  ..._areaFields,
  city: {
    id: cities.id,
    city: cities.city,
  },
  state: {
    id: states.id,
    state: states.state,
  },
};

export const specialDateFields = {
  id: specialDates.id,
  propertyId: specialDates.propertyId,
  date: specialDates.date,
  price: specialDates.price,
  adultExtraGuestCharge: specialDates.adultExtraGuestCharge,
  childExtraGuestCharge: specialDates.childExtraGuestCharge,
  infantExtraGuestCharge: specialDates.infantExtraGuestCharge,
  baseGuestCount: specialDates.baseGuestCount,
  discount: specialDates.discount,
};

export const amenityFields = {
  id: amenities.id,
  name: amenities.name,
  icon: amenities.icon,
  weight: amenities.weight,
  isPaid: amenities.isPaid,
  isUSP: amenities.isUSP,
  createdAt: amenities.createdAt,
  updatedAt: amenities.updatedAt,
  adminCreatedBy: amenities.adminCreatedBy,
  adminUpdatedBy: amenities.adminUpdatedBy,
};

export const activityFields = {
  id: activities.id,
  name: activities.name, 
  icon: activities.icon,
  weight: activities.weight,
  isPaid: activities.isPaid,
  isUSP: activities.isUSP,
  createdAt: activities.createdAt,
  updatedAt: activities.updatedAt,
  adminCreatedBy: activities.adminCreatedBy,
  adminUpdatedBy: activities.adminUpdatedBy,
};

export const adminFields = {
  id: admins.id,
  firstName: admins.firstName,
  lastName: admins.lastName,
  email: admins.email,
  phoneNumber: admins.phoneNumber,
};

export const userFields = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
  mobileNumber: users.mobileNumber,
  whatsappNumber: users.whatsappNumber,
  gender: users.gender,
  alternateContact: users.alternateContact,
  bankAccounts: users.bankAccounts,
  addressDetails: users.addressDetails,
  adminCreatedBy: users.adminCreatedBy,
  adminUpdatedBy: users.adminUpdatedBy,
  createdBy: users.createdBy,
  updatedBy: users.updatedBy,
};

export const customerFields = {
  id: customers.id,
  firstName: customers.firstName,
  lastName: customers.lastName,
  email: customers.email,
  dob: customers.dob,
  mobileNumber: customers.mobileNumber,
  gender: customers.gender,
};

export const _bookingFields = {
  id: bookings.id,
  propertyId: bookings.propertyId,
  customerId: bookings.customerId,
  bookingType: bookings.bookingType,
  bookingSource: bookings.bookingSource,
  adultCount: bookings.adultCount,
  childrenCount: bookings.childrenCount,
  infantCount: bookings.infantCount,
  checkinDate: bookings.checkinDate,
  checkoutDate: bookings.checkoutDate,
  bookingRemarks: bookings.bookingRemarks,
  specialRequests: bookings.specialRequests,
  
  rentalCharge: bookings.rentalCharge,
  extraGuestCharge: bookings.extraGuestCharge,
  ownerDiscount: bookings.ownerDiscount,
  multipleNightsDiscount: bookings.multipleNightsDiscount,
  couponDiscount: bookings.couponDiscount,
  totalDiscount: bookings.totalDiscount,
  gstAmount: bookings.gstAmount,
  gstPercentage: bookings.gstPercentage,
  otaCommission: bookings.otaCommission,
  paymentGatewayCharge: bookings.paymentGatewayCharge,
  netOwnerRevenue: bookings.netOwnerRevenue,
  
  // Add missing fields for admin/user tracking
  isPaid: bookings.isPaid,
  status: bookings.status,
  createdAt: bookings.createdAt,
  updatedAt: bookings.updatedAt,
  adminCreatedBy: bookings.adminCreatedBy,
  adminUpdatedBy: bookings.adminUpdatedBy,
  createdBy: bookings.createdBy,
  updatedBy: bookings.updatedBy,
};

export const bookingFields = {
  ..._bookingFields,
  property: {
    id: properties.id,
    propertyName: properties.propertyName,
    propertyCode: properties.propertyCode,
    
    bedroomCount: properties.bedroomCount,
    bathroomCount: properties.bathroomCount,
    doubleBedCount: properties.doubleBedCount,
    singleBedCount: properties.singleBedCount,
    mattressCount: properties.mattressCount,
    baseGuestCount: properties.baseGuestCount,
    maxGuestCount: properties.maxGuestCount,
    defaultGstPercentage: properties.defaultGstPercentage,
    checkinTime: properties.checkinTime,
    checkoutTime: properties.checkoutTime,
  },
  // cancellationReferencePerson: {
  //   id: users.id,
  //   firstName: users.firstName,
  //   lastName: users.lastName,
  //   email: users.email,
  //   mobileNumber: users.mobileNumber,
  //   whatsappNumber: users.whatsappNumber,
  //   role: users.role,
  // },
  cancellation: {
    id: cancellations.id,
    bookingId: cancellations.bookingId,
    refundAmount: cancellations.refundAmount,
    refundStatus: cancellations.refundStatus,
    cancellationType: cancellations.cancellationType,
    referencePersonId: cancellations.referencePersonId,
    createdAt: cancellations.createdAt,
    updatedAt: cancellations.updatedAt,
    adminCreatedBy: cancellations.adminCreatedBy,
    adminUpdatedBy: cancellations.adminUpdatedBy,
    createdBy: cancellations.createdBy,
    updatedBy: cancellations.updatedBy,
  },
  customer: {
    id: customers.id,
    firstName: customers.firstName,
    lastName: customers.lastName,
    email: customers.email,
    dob: customers.dob,
    mobileNumber: customers.mobileNumber,
    gender: customers.gender,
  },
  bookingCreator: {
    ...userFields,
  },
};

export const _paymentFields = {
  id: payments.id,
  bookingId: payments.bookingId,
  transactionType: payments.transactionType,
  amount: payments.amount,
  paymentDate: payments.paymentDate,
  referencePersonId: payments.referencePersonId,
  paymentType: payments.paymentType,
  paymentMode: payments.paymentMode,

  bankAccountNumber: payments.bankAccountNumber,
  bankName: payments.bankName,
  bankAccountHolderName: payments.bankAccountHolderName,
  bankIfsc: payments.bankIfsc,
  bankNickname: payments.bankNickname,
};

export const paymentFields = {
  ..._paymentFields,
  referencePerson: {
    ...userFields,
  },
};

export const ezeeWebhookFields = {
  id: ezeeWebhookData.id,
  reqBody: ezeeWebhookData.reqBody,
  status: ezeeWebhookData.status,
  createdAt: ezeeWebhookData.createdAt,
};

export const safetyHygieneFields = {
  id: safetyHygiene.id,
  name: safetyHygiene.name,
  icon: safetyHygiene.icon,
  createdAt: safetyHygiene.createdAt,
  updatedAt: safetyHygiene.updatedAt,
  adminCreatedBy: safetyHygiene.adminCreatedBy,
  adminUpdatedBy: safetyHygiene.adminUpdatedBy,
};

export const couponFields = {
  id: coupons.id,
  name: coupons.name,
  code: coupons.code,
  discountPercentage: coupons.discountPercentage,
  flatDiscount: coupons.flatDiscount,
  minBookingAmount: coupons.minBookingAmount,
  maxDiscountAmount: coupons.maxDiscountAmount,
  applicableDays: coupons.applicableDays,
  isActive: coupons.isActive,
  maxUses: coupons.maxUses,
  usedCount: coupons.usedCount,
  createdAt: coupons.createdAt,
  updatedAt: coupons.updatedAt,
};

export const discountPlanFields = {
  id: discountPlans.id,
  name: discountPlans.name,
  isActive: discountPlans.isActive,
  createdAt: discountPlans.createdAt,
  updatedAt: discountPlans.updatedAt,
};

export const discountPlanValueFields = {
  id: discountPlansValues.id,
  discountPlanId: discountPlansValues.discountPlanId,
  minDays: discountPlansValues.minDays,
  discountPercentage: discountPlansValues.discountPercentage,
  flatDiscount: discountPlansValues.flatDiscount,
  createdAt: discountPlansValues.createdAt,
  updatedAt: discountPlansValues.updatedAt,
};

export const cancellationPlanFields = {
  id: cancellationPlans.id,
  name: cancellationPlans.name,
  isActive: cancellationPlans.isActive,
  createdAt: cancellationPlans.createdAt,
  updatedAt: cancellationPlans.updatedAt,
};

export const cancellationPercentageFields = {
  id: cancellationPercentages.id,
  cancellationPlanId: cancellationPercentages.cancellationPlanId,
  percentage: cancellationPercentages.percentage,
  days: cancellationPercentages.days,
  lessThan: cancellationPercentages.lessThan,
  createdAt: cancellationPercentages.createdAt,
  updatedAt: cancellationPercentages.updatedAt,
};

export const enquiryFields = {
  id: enquiries.id,
  firstName: enquiries.firstName,
  lastName: enquiries.lastName,
  email: enquiries.email,
  phoneNumber: enquiries.phoneNumber,
  enquiryType: enquiries.enquiryType,
  subject: enquiries.subject,
  message: enquiries.message,
  propertyId: enquiries.propertyId,
  eventDate: enquiries.eventDate,
  guestCount: enquiries.guestCount,
  checkinDate: enquiries.checkinDate,
  checkoutDate: enquiries.checkoutDate,
  status: enquiries.status,
  responseMessage: enquiries.responseMessage,
  responseDate: enquiries.responseDate,
  createdAt: enquiries.createdAt,
  updatedAt: enquiries.updatedAt,
} as const;

export const enquiryFieldsWithProperty = {
  ...enquiryFields,
  property: {
    id: properties.id,
    slug: properties.slug,
  },
} as const;

export const cmsFields = {
  id: cms.id,
  title: cms.title,
  heading: cms.heading,
  subHeading: cms.subHeading,
  content: cms.content,
  photo: cms.photo,
  isActive: cms.isActive,
  meta: cms.meta,
  createdAt: cms.createdAt,
  updatedAt: cms.updatedAt,
};

export const carouselFields = {
  id: carousel.id,
  heading: carousel.heading,
  subHeading: carousel.subHeading,
  weight: carousel.weight,
  property: carousel.property,
  createdAt: carousel.createdAt,
  updatedAt: carousel.updatedAt,
};

export const tagFields = {
  id: tags.id,
  name: tags.name,
  color: tags.color,
  createdAt: tags.createdAt,
  updatedAt: tags.updatedAt,
};

export const collectionFields = {
  id: collections.id,
  name: collections.name,
  slug: collections.slug,
  isActive: collections.isActive,
  weight: collections.weight,
  createdAt: collections.createdAt,
  updatedAt: collections.updatedAt,
};

export const collectionFullFields = {
  id: collections.id,
  name: collections.name,
  description: collections.description,
  heading: collections.heading,
  slug: collections.slug,
  weight: collections.weight,
  hpc: collections.hpc,
  logo: collections.logo,
  altText: collections.altText,
  isActive: collections.isActive,
  meta: collections.meta,
  faqs: collections.faqs,
  info: collections.info,
  createdAt: collections.createdAt,
  updatedAt: collections.updatedAt,
};

export const collectionPropertyFields = {
  collectionId: collectionProperties.collectionId,
  propertyId: collectionProperties.propertyId,
  createdAt: collectionProperties.createdAt,
  updatedAt: collectionProperties.updatedAt,
};

export const collectionWithPropertiesFields = {
  ...collectionFullFields,
  properties: {
    id: properties.id,
    propertyName: properties.propertyName,
    propertyCode: properties.propertyCode,
    area: {
      area: areas.area,
    },
    city: {
      city: cities.city,
    },
  },
};

export const faqFields = {
  id: faqs.id,
  question: faqs.question,
  answer: faqs.answer,
  category: faqs.category,
  weight: faqs.weight,
  createdAt: faqs.createdAt,
  updatedAt: faqs.updatedAt,
};


export const _bankFields = {
  id: bankDetails.id,
  userId: bankDetails.userId,
  bankName: bankDetails.bankName,
  bankAccountHolderName: bankDetails.accountHolderName,
  bankAccountNumber: bankDetails.accountNumber,
  // bankNickname: bankDetails.bankNickname,
  bankIfsc: bankDetails.ifscCode,
};

export const blockedDateFields = {
  id: blockedDates.id,
  blockedDate: blockedDates.blockedDate,
};
