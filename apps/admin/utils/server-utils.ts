import {
  bookingTypeEnum,
  cancellationTypeEnum,
  genderEnum,
  paymentModeEnum,
  paymentTypeEnum,
  refundStatusEnum,
  transactionTypeEnum,
} from "@repo/db/schema";
import { DateTime } from "luxon";
import "server-only";
import { v4 } from "uuid";
import {
  _BookingData,
  _PaymentData,
  _Property,
  Admin,
  BankDetail,
  CancellationFormData,
  CustomerData,
  Gender,
  Owner,
  SpecialDateData,
  User
} from "./types";

export function uniqueStringFilter(data: string[]): string[] {
  const set = new Set<string>();
  const res: string[] = [];
  data.forEach((str) => {
    if (!set.has(str)) {
      set.add(str);
      res.push(str);
    }
  });
  return res;
}

export function parseFilterParams(searchParams: {
  [key: string]: string | string[] | undefined;
}): { searchKey: string; searchValue: string } | null {
  const { searchKey, searchValue } = searchParams;
  if (
    typeof searchKey === "string" &&
    typeof searchValue === "string" &&
    searchKey.length > 0 &&
    searchValue.length > 0
  ) {
    return { searchKey, searchValue };
  }
  return null;
}

export function parseLimitOffset(searchParams: {
  [key: string]: string | string[] | undefined;
}): { limit: number; offset: number } {
  const { page, itemsPerPage } = searchParams;

  let limit = 10;
  let offset = 0;

  if (itemsPerPage) {
    const itemsPerPageNum = Number(itemsPerPage);
    if (!Number.isNaN(itemsPerPageNum)) {
      limit = Math.min(100, itemsPerPageNum);
    }
  }

  if (page) {
    const pageNum = Number(page);
    if (!Number.isNaN(pageNum)) {
      offset = Math.max(0, limit * (pageNum - 1));
    }
  }

  return { limit, offset };
}

export function parseString(str: string | undefined): string | null {
  if (str === undefined || str.length === 0) {
    return null;
  }
  return str;
}

export function parseBoolean(str: string | undefined): boolean {
  if (str?.toLowerCase() === "true") return true;
  return false;
}

export function parseNumber(str: string | undefined): number | null {
  if (str === undefined) {
    return null;
  }
  const num = Number(str);
  if (Number.isNaN(num)) {
    throw new Error("Invalid Value");
  }
  return num;
}

export function validateDateStr(dateStr: string | undefined): string | null {
  if (!dateStr) return null;
  const dt = DateTime.fromSQL(dateStr);
  if (dt.isValid) {
    return dateStr;
  }
  return null;
}

export function validateTimeStr(timeStr: string | undefined): string | null {
  if (!timeStr) return null;
  const time = DateTime.fromSQL(timeStr);
  if (time.isValid) {
    return timeStr;
  }
  return null;
}

export function validatePropertyData(data: _Property): string | null {
  // Checks
  if (!data.propertyName || data.propertyName.length === 0) {
    return "Invalid Property Name.";
  }
  if (data.amenities) {
    const uniqueAmenityTitles = uniqueStringFilter(
      data.amenities.map((x) => x.id),
    );
    if (uniqueAmenityTitles.length !== data.amenities.length) {
      return "Repeated amenities are not allowed.";
    }
  }
  if (data.activities) {
    const uniqueActivityTitles = uniqueStringFilter(
      data.activities.map((x) => x.id),
    );
    if (uniqueActivityTitles.length !== data.activities.length) {
      return "Repeated activities are not allowed.";
    }
  }
  return null;
}

export function parseSpecialDates(formData: FormData): {
  data?: SpecialDateData[];
  error?: string;
} {
  const seen = new Set<string>();

  function isUniqueString(str: string): string | null {
    if (seen.has(str)) {
      return null; // Found a repeated string
    } else {
      seen.add(str);
      return str; // New string
    }
  }

  const res: SpecialDateData[] = [];
  for (const key of formData.keys()) {
    if (key.startsWith("special-date-")) {
      const uuid = key.substring(13);
      const dateStr = formData.get(`special-date-${uuid}`)?.toString();
      if (!dateStr) {
        return { error: "Invalid date." };
      }

      const uniqueString = isUniqueString(dateStr);
      if (!uniqueString) {
        return { error: "Repeated dates are not allowed." };
      }

      const data: SpecialDateData = {
        id: v4(),
        date: dateStr,
        price: parseNumber(formData.get(`special-price-${uuid}`)?.toString()),
        adultExtraGuestCharge: parseNumber(
          formData.get(`special-adultExtraGuestCharge-${uuid}`)?.toString(),
        ),
        childExtraGuestCharge: parseNumber(
          formData.get(`special-childExtraGuestCharge-${uuid}`)?.toString(),
        ),
        infantExtraGuestCharge: parseNumber(
          formData.get(`special-infantExtraGuestCharge-${uuid}`)?.toString(),
        ),
        baseGuestCount: parseNumber(
          formData.get(`special-baseGuestCount-${uuid}`)?.toString(),
        ),
        discount: parseNumber(
          formData.get(`special-discount-${uuid}`)?.toString(),
        ),
      };
      res.push(data);
    }
  }
  console.log(JSON.stringify(res));
  return { data: res };
}

export function parseAdminFormData(formData: FormData): Omit<Admin, 'adminCreatedBy' | 'adminUpdatedBy'> {
  const firstName = parseString(formData.get("firstName")?.toString());
  const email = parseString(formData.get("email")?.toString());
  const phoneNumber = parseString(formData.get("phoneNumber")?.toString());

  if (firstName === null) {
    throw new Error("Please enter admin first name.");
  }
  if (email === null) {
    throw new Error("Please enter admin email.");
  }
  if (phoneNumber === null) {
    throw new Error("Please enter admin phone number.");
  }

  return {
    id: v4(),
    firstName,
    lastName: parseString(formData.get("lastName")?.toString()),
    email,
    phoneNumber,

    gender: parseString(formData.get("gender")?.toString()) as Gender | null,
    whatsappNumber: parseString(formData.get("whatsappNumber")?.toString()),
    alternateContact: parseString(formData.get("alternateContact")?.toString()),
    addressDetails: formData.get("addressDetails") ?
      JSON.parse(formData.get("addressDetails")?.toString() || "{}") : {},

    loginAt: parseString(formData.get("loginAt")?.toString()),
    logoutAt: parseString(formData.get("logoutAt")?.toString()),
  };
}

export function parsePropertyFormData(formData: FormData): Omit<_Property, 'adminCreatedBy' | 'adminUpdatedBy' | 'createdBy' | 'updatedBy' | 'heading' | 'allowCallBooking' | 'propertyDescription' | 'propertyShortDescription' | 'isInstantBooking' | 'isPublished' | 'isVerified' | 'verificationStatus' | 'verificationRemarks' | 'isDeleted' | 'isPaid'> {
  const propertyName = parseString(formData.get("propertyName")?.toString());
  const propertyCode = parseString(formData.get("propertyCode")?.toString());

  if (!propertyName) {
    throw new Error("Enter Property name.");
  }
  if (!propertyCode) {
    throw new Error("Enter Property code.");
  }

  const amenitiesIds: string[] = [];
  const activitiesIds: string[] = [];

  for (const key of formData.keys()) {
    if (key.startsWith("amenity-title-")) {
      amenitiesIds.push(key.substring(14));
    } else if (key.startsWith("activity-title-")) {
      activitiesIds.push(key.substring(15));
    }
  }

  // const amenities: AmenityData[] = uniqueStringFilter(amenitiesIds).map(
  //   (id) => {
  //     const title = parseString(
  //       formData.get(`amenity-title-${id}`)?.toString(),
  //     );
  //     const weight = parseNumber(
  //       formData.get(`amenity-weight-${id}`)?.toString(),
  //     );
  //     const isPaid = parseBoolean(
  //       formData.get(`amenity-isPaid-${id}`)?.toString(),
  //     );
  //     const isUSP = parseBoolean(
  //       formData.get(`amenity-isUSP-${id}`)?.toString(),
  //     );
  //     if (!title || title.length === 0) {
  //       throw new Error("Invalid Amenity name.");
  //     }
  //     return { id: v4(), amenity: title, weight, isPaid, isUSP };
  //   },
  // );

  // const activities: ActivityData[] = uniqueStringFilter(activitiesIds).map(
  //   (id) => {
  //     const title = parseString(
  //       formData.get(`activity-title-${id}`)?.toString(),
  //     );
  //     const weight = parseNumber(
  //       formData.get(`activity-weight-${id}`)?.toString(),
  //     );
  //     const isPaid = parseBoolean(
  //       formData.get(`activity-isPaid-${id}`)?.toString(),
  //     );
  //     const isUSP = parseBoolean(
  //       formData.get(`activity-isUSP-${id}`)?.toString(),
  //     );
  //     if (!title || title.length === 0) {
  //       throw new Error("Invalid Activity name.");
  //     }
  //     return { id: v4(), activity: title, weight, isPaid, isUSP };
  //   },
  // );


  return {
    // id: v4(),
    propertyName,
    propertyCode,
    propertyCodeName: parseString(formData.get("propertyCodeName")?.toString()) ?? null,
    description: parseString(formData.get("description")?.toString()) ?? "",
    homeRulesTruths: parseString(formData.get("homeRulesTruths")?.toString()) ?? null,

    baseGuestCount: parseNumber(formData.get("baseGuestCount")?.toString()) ?? null,
    maxGuestCount: parseNumber(formData.get("maxGuestCount")?.toString()) ?? null,

    weekdayPrice: parseNumber(formData.get("weekdayPrice")?.toString()) ?? null,
    weekdayAdultExtraGuestCharge: parseNumber(
      formData.get("weekdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    weekdayChildExtraGuestCharge: parseNumber(
      formData.get("weekdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    weekdayInfantExtraGuestCharge: parseNumber(
      formData.get("weekdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    weekdayBaseGuestCount: parseNumber(
      formData.get("weekdayBaseGuestCount")?.toString(),
    ) ?? null,
    weekdayDiscount: parseNumber(formData.get("weekdayDiscount")?.toString()) ?? null,

    weekendPrice: parseNumber(formData.get("weekendPrice")?.toString()) ?? null,
    weekendAdultExtraGuestCharge: parseNumber(
      formData.get("weekendAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendChildExtraGuestCharge: parseNumber(
      formData.get("weekendChildExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendInfantExtraGuestCharge: parseNumber(
      formData.get("weekendInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendBaseGuestCount: parseNumber(
      formData.get("weekendBaseGuestCount")?.toString(),
    ) ?? null,
    weekendDiscount: parseNumber(formData.get("weekendDiscount")?.toString()) ?? null,

    weekendSaturdayPrice: parseNumber(
      formData.get("weekendSaturdayPrice")?.toString(),
    ) ?? null,
    weekendSaturdayAdultExtraGuestCharge: parseNumber(
      formData.get("weekendSaturdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendSaturdayChildExtraGuestCharge: parseNumber(
      formData.get("weekendSaturdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendSaturdayInfantExtraGuestCharge: parseNumber(
      formData.get("weekendSaturdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    weekendSaturdayBaseGuestCount: parseNumber(
      formData.get("weekendSaturdayBaseGuestCount")?.toString(),
    ) ?? null,
    weekendSaturdayDiscount: parseNumber(
      formData.get("weekendSaturdayDiscount")?.toString(),
    ) ?? null,

    mondayPrice: parseNumber(formData.get("mondayPrice")?.toString()) ?? null,
    mondayAdultExtraGuestCharge: parseNumber(
      formData.get("mondayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    mondayChildExtraGuestCharge: parseNumber(
      formData.get("mondayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    mondayInfantExtraGuestCharge: parseNumber(
      formData.get("mondayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    mondayBaseGuestCount: parseNumber(
      formData.get("mondayBaseGuestCount")?.toString(),
    ) ?? null,
    mondayDiscount: parseNumber(formData.get("mondayDiscount")?.toString()) ?? null,

    tuesdayPrice: parseNumber(formData.get("tuesdayPrice")?.toString()) ?? null,
    tuesdayAdultExtraGuestCharge: parseNumber(
      formData.get("tuesdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    tuesdayChildExtraGuestCharge: parseNumber(
      formData.get("tuesdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    tuesdayInfantExtraGuestCharge: parseNumber(
      formData.get("tuesdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    tuesdayBaseGuestCount: parseNumber(
      formData.get("tuesdayBaseGuestCount")?.toString(),
    ) ?? null,
    tuesdayDiscount: parseNumber(formData.get("tuesdayDiscount")?.toString()) ?? null,

    wednesdayPrice: parseNumber(formData.get("wednesdayPrice")?.toString()) ?? null,
    wednesdayAdultExtraGuestCharge: parseNumber(
      formData.get("wednesdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    wednesdayChildExtraGuestCharge: parseNumber(
      formData.get("wednesdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    wednesdayInfantExtraGuestCharge: parseNumber(
      formData.get("wednesdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    wednesdayBaseGuestCount: parseNumber(
      formData.get("wednesdayBaseGuestCount")?.toString(),
    ) ?? null,
    wednesdayDiscount: parseNumber(
      formData.get("wednesdayDiscount")?.toString(),
    ) ?? null,

    thursdayPrice: parseNumber(formData.get("thursdayPrice")?.toString()) ?? null,
    thursdayAdultExtraGuestCharge: parseNumber(
      formData.get("thursdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    thursdayChildExtraGuestCharge: parseNumber(
      formData.get("thursdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    thursdayInfantExtraGuestCharge: parseNumber(
      formData.get("thursdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    thursdayBaseGuestCount: parseNumber(
      formData.get("thursdayBaseGuestCount")?.toString(),
    ) ?? null,
    thursdayDiscount: parseNumber(formData.get("thursdayDiscount")?.toString()) ?? null,

    fridayPrice: parseNumber(formData.get("fridayPrice")?.toString()) ?? null,
    fridayAdultExtraGuestCharge: parseNumber(
      formData.get("fridayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    fridayChildExtraGuestCharge: parseNumber(
      formData.get("fridayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    fridayInfantExtraGuestCharge: parseNumber(
      formData.get("fridayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    fridayBaseGuestCount: parseNumber(
      formData.get("fridayBaseGuestCount")?.toString(),
    ) ?? null,
    fridayDiscount: parseNumber(formData.get("fridayDiscount")?.toString()) ?? null,

    saturdayPrice: parseNumber(formData.get("saturdayPrice")?.toString()) ?? null,
    saturdayAdultExtraGuestCharge: parseNumber(
      formData.get("saturdayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    saturdayChildExtraGuestCharge: parseNumber(
      formData.get("saturdayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    saturdayInfantExtraGuestCharge: parseNumber(
      formData.get("saturdayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    saturdayBaseGuestCount: parseNumber(
      formData.get("saturdayBaseGuestCount")?.toString(),
    ) ?? null,
    saturdayDiscount: parseNumber(formData.get("saturdayDiscount")?.toString()) ?? null,

    sundayPrice: parseNumber(formData.get("sundayPrice")?.toString()) ?? null,
    sundayAdultExtraGuestCharge: parseNumber(
      formData.get("sundayAdultExtraGuestCharge")?.toString(),
    ) ?? null,
    sundayChildExtraGuestCharge: parseNumber(
      formData.get("sundayChildExtraGuestCharge")?.toString(),
    ) ?? null,
    sundayInfantExtraGuestCharge: parseNumber(
      formData.get("sundayInfantExtraGuestCharge")?.toString(),
    ) ?? null,
    sundayBaseGuestCount: parseNumber(
      formData.get("sundayBaseGuestCount")?.toString(),
    ) ?? null,
    sundayDiscount: parseNumber(formData.get("sundayDiscount")?.toString()) ?? null,

    daywisePrice: parseBoolean(formData.get("daywisePrice")?.toString()) ?? null,
    isDisabled: parseBoolean(formData.get("isDisabled")?.toString()) ?? null,

    bedroomCount: parseNumber(formData.get("bedroomCount")?.toString()) ?? null,
    bathroomCount: parseNumber(formData.get("bathroomCount")?.toString()) ?? null,
    doubleBedCount: parseNumber(formData.get("doubleBedCount")?.toString()) ?? null,
    singleBedCount: parseNumber(formData.get("singleBedCount")?.toString()) ?? null,
    mattressCount: parseNumber(formData.get("mattressCount")?.toString()) ?? null,

    bookingType: parseString(formData.get("bookingType")?.toString()) ?? null,
    defaultGstPercentage: parseNumber(
      formData.get("defaultGstPercentage")?.toString(),
    ) ?? null,
    checkinTime: validateTimeStr(formData.get("checkinTime")?.toString()) ?? null,
    checkoutTime: validateTimeStr(formData.get("checkoutTime")?.toString()) ?? null,

    latitude: parseString(formData.get("latitude")?.toString()) ?? null,
    longitude: parseString(formData.get("longitude")?.toString()) ?? null,
    mapLink: parseString(formData.get("mapLink")?.toString()) ?? null,

    address: parseString(formData.get("address")?.toString()) ?? null,
    areaId: parseString(formData.get("areaId")?.toString()) ?? null,
    cityId: parseString(formData.get("cityId")?.toString()) ?? null,
    stateId: parseString(formData.get("stateId")?.toString()) ?? null,
    pincode: parseString(formData.get("pincode")?.toString()) ?? null,

    propertyTypeId: parseString(formData.get("propertyTypeId")?.toString()) ?? null,
    // activities: activities,
    // amenities: amenities,

    allowEnquiry: parseBoolean(formData.get("allowEnquiry")?.toString()) ?? false,
    allowOnlineBooking: parseBoolean(formData.get("allowOnlineBooking")?.toString()) ?? false,
    commissionPercentage: parseNumber(formData.get("commissionPercentage")?.toString()) ?? 0,
    securityDeposit: parseNumber(formData.get("securityDeposit")?.toString()) ?? 0,
    weight: parseString(formData.get("weight")?.toString()) ?? "0",

    slug: parseString(formData.get("slug")?.toString()) ?? null,
    showOnInstafarms: parseBoolean(formData.get("showOnInstafarms")?.toString()) ?? true,
    jarvisSyncPropertyId: parseString(formData.get("jarvisSyncPropertyId")?.toString()) ?? null,
    faqs: [], // Add default value
    meta: [], // Add default value
    sections: null,
  };
}

export function parseUserFormData(formData: FormData): Omit<User, 'adminCreatedBy' | 'adminUpdatedBy' | 'createdBy' | 'updatedBy' | 'isDisabled' | 'isPaid' | 'role'> {
  const firstName = parseString(formData.get("firstName")?.toString());
  const email = parseString(formData.get("email")?.toString());
  const mobileNumber = parseString(formData.get("mobileNumber")?.toString());

  if (!firstName) {
    throw new Error("Name missing.");
  }
  if (!email) {
    throw new Error("Email missing.");
  }
  if (!mobileNumber) {
    throw new Error("Mobile Number missing.");
  }

  return {
    id: v4(),
    firstName,
    lastName: parseString(formData.get("lastName")?.toString()),
    mobileNumber,
    whatsappNumber: parseString(formData.get("whatsappNumber")?.toString()),
    email: email.toLowerCase(),
    gender: (() => {
      const genderValue = parseString(formData.get("gender")?.toString());
      return (genderValue === "Male" || genderValue === "Female") ? genderValue : null;
    })(),
    alternateContact: parseString(formData.get("alternateContact")?.toString()),
    bankAccounts: [],
    addressDetails: parseString(formData.get("addressDetails")?.toString()) ?? null,
  };
}

export function parseCancellationFormData(
  formData: FormData,
): CancellationFormData {
  const refundAmount = parseNumber(formData.get("refundAmount")?.toString());
  const refundStatus = refundStatusEnum.enumValues.find(
    (x) => x === formData.get("refundStatus")?.toString(),
  );
  const cancellationType = cancellationTypeEnum.enumValues.find(
    (x) => x === formData.get("cancellationType")?.toString(),
  );
  const referencePersonId = parseString(
    formData.get("cancellationReferencePersonId")?.toString(),
  );

  if (!refundAmount) {
    throw new Error("Invalid Refund Amount");
  }
  if (!refundStatus) {
    throw new Error("Invalid Refund Status");
  }
  if (!cancellationType) {
    throw new Error("Invalid Cancellation type.");
  }
  if (!referencePersonId) {
    throw new Error("No reference person selected");
  }

  return {
    refundAmount,
    refundStatus,
    cancellationType,
    referencePersonId,
  };
}

export function parsePaymentFormData(
  formData: FormData,
): Omit<_PaymentData, "bookingId">[] {
  const ids: string[] = [];
  for (const key of formData.keys()) {
    if (key.startsWith("payment-amount-")) {
      ids.push(key.substring(15));
    }
  }

  const data = ids.map((id) => {
    const amount = parseNumber(
      formData.get(`payment-amount-${id}`)?.toString(),
    );
    const paymentDate = parseString(formData.get(`payment-${id}`)?.toString());
    const referencePersonId = parseString(
      formData.get(`payment-referencePersonId-${id}`)?.toString(),
    );
    const paymentMode = paymentModeEnum.enumValues.find(
      (x) =>
        x ===
        parseString(formData.get(`payment-paymentMode-${id}`)?.toString()),
    );
    const transactionType = transactionTypeEnum.enumValues.find(
      (x) =>
        x ===
        parseString(formData.get(`payment-transactionType-${id}`)?.toString()),
    );
    const paymentType = paymentTypeEnum.enumValues.find(
      (x) =>
        x ===
        parseString(formData.get(`payment-paymentType-${id}`)?.toString()),
    );
    if (!amount) {
      throw new Error("Invalid Amount.");
    }
    if (!paymentDate || !DateTime.fromSQL(paymentDate).isValid) {
      throw new Error("Invalid payment date.");
    }
    if (!referencePersonId) {
      throw new Error("No reference person selected.");
    }
    if (!transactionType) {
      throw new Error("Select transaction type.");
    }
    if (!paymentType) {
      throw new Error("Select payment type.");
    }
    if (!paymentMode) {
      throw new Error("Select payment mode.");
    }
    return {
      id,
      paymentDate,
      transactionType: transactionType,
      amount,
      referencePersonId,
      paymentType,
      paymentMode,
      bankName: parseString(formData.get(`bankName-${id}`)?.toString()),
      bankAccountHolderName: parseString(
        formData.get(`bankAccountHolderName-${id}`)?.toString(),
      ),
      bankAccountNumber: parseString(
        formData.get(`bankAccountNumber-${id}`)?.toString(),
      ),
      bankIfsc: parseString(formData.get(`bankIfsc-${id}`)?.toString()),
      bankNickname: parseString(formData.get(`bankNickname-${id}`)?.toString()),
    };
  });

  return data;
}

export function parseBankFormData(formData: FormData): BankDetail[] {
  const ids: string[] = [];
  for (const key of formData.keys()) {
    if (key.startsWith("bankName-")) {
      ids.push(key.substring(9));
    }
  }
  return ids.map((id) => ({
    id,
    bankName: parseString(formData.get(`bankName-${id}`)?.toString()),
    bankAccountHolderName: parseString(
      formData.get(`bankAccountHolderName-${id}`)?.toString(),
    ),
    bankAccountNumber: parseString(
      formData.get(`bankAccountNumber-${id}`)?.toString(),
    ),
    bankIfsc: parseString(formData.get(`bankIfsc-${id}`)?.toString()),
    bankNickname: parseString(formData.get(`bankNickname-${id}`)?.toString()),
  }));
}

export function parseBookingFormData(formData: FormData): Omit<_BookingData, 'adminCreatedBy' | 'adminUpdatedBy' | 'createdBy' | 'updatedBy' | 'isPaid' | 'createdAt' | 'updatedAt'> {
  const propertyId = parseString(formData.get("propertyId")?.toString());
  const bookingType = bookingTypeEnum.enumValues.find(
    (x) => x === parseString(formData.get("bookingType")?.toString()),
  );
  const customerId = parseString(formData.get("customerId")?.toString());
  const adultCount = parseNumber(formData.get("adultCount")?.toString());
  const childrenCount = parseNumber(formData.get("childrenCount")?.toString());
  const infantCount = parseNumber(formData.get("infantCount")?.toString());
  const checkinDate = validateDateStr(formData.get("checkinDate")?.toString());
  const checkoutDate = validateDateStr(
    formData.get("checkoutDate")?.toString(),
  );
  // const bookingCreatorId = parseString(
  //   formData.get("bookingCreatorId")?.toString(),
  // );
  const rentalCharge = parseNumber(formData.get("rentalCharge")?.toString());
  const extraGuestCharge = parseNumber(
    formData.get("extraGuestCharge")?.toString(),
  );
  const ownerDiscount = parseNumber(formData.get("ownerDiscount")?.toString());
  const multipleNightsDiscount = parseNumber(
    formData.get("multipleNightsDiscount")?.toString(),
  );
  const couponDiscount = parseNumber(
    formData.get("couponDiscount")?.toString(),
  );
  const totalDiscount = parseNumber(formData.get("totalDiscount")?.toString());
  const gstAmount = parseNumber(formData.get("gstAmount")?.toString());
  const gstPercentage = parseNumber(formData.get("gstPercentage")?.toString());
  const otaCommission = parseNumber(formData.get("otaCommission")?.toString());
  const paymentGatewayCharge = parseNumber(
    formData.get("paymentGatewayCharge")?.toString(),
  );
  const netOwnerRevenue = parseNumber(
    formData.get("netOwnerRevenue")?.toString(),
  );

  // Validations
  if (!propertyId || propertyId.length === 0) {
    throw new Error("No property selected");
  }
  if (!customerId || customerId.length === 0) {
    throw new Error("No customer selected");
  }
  if (!bookingType) {
    throw new Error("Invalid Booking type");
  }
  if (adultCount === null || adultCount < 1) {
    throw new Error("Enter number of adults");
  }
  if (childrenCount === null || childrenCount < 0) {
    throw new Error("Enter number of children");
  }
  if (infantCount === null || infantCount < 0) {
    throw new Error("Enter number of infants");
  }
  if (!checkinDate) {
    throw new Error("Invalid checkin date");
  }
  if (!checkoutDate) {
    throw new Error("Invalid checkout date");
  }
  const checkinDt = DateTime.fromSQL(checkinDate);
  const checkoutDt = DateTime.fromSQL(checkoutDate);
  if (checkoutDt.diff(checkinDt, "days").days < 1) {
    throw new Error("Check out date should be later than check in date");
  }
  // if (!bookingCreatorId) {
  //   throw new Error("No booking creator selected.");
  // }
  if (rentalCharge === null || rentalCharge < 0) {
    throw new Error("Enter Rental Charge");
  }
  if (extraGuestCharge === null || extraGuestCharge < 0) {
    throw new Error("Enter Extra guest Charge");
  }
  if (ownerDiscount === null || ownerDiscount < 0) {
    throw new Error("Enter owner discount");
  }
  if (multipleNightsDiscount === null || multipleNightsDiscount < 0) {
    throw new Error("Enter multiple nights discount");
  }
  if (couponDiscount === null || couponDiscount < 0) {
    throw new Error("Enter coupon discount");
  }
  if (totalDiscount === null || totalDiscount < 0) {
    throw new Error("Enter total discount");
  }
  if (gstAmount === null || gstAmount < 0) {
    throw new Error("Enter gst amount");
  }
  if (gstPercentage === null || gstPercentage < 0) {
    throw new Error("Enter gst percentage");
  }
  if (otaCommission === null || otaCommission < 0) {
    throw new Error("Enter ota commission");
  }
  if (paymentGatewayCharge === null || paymentGatewayCharge < 0) {
    throw new Error("Enter payment gateway charge");
  }
  if (netOwnerRevenue === null || netOwnerRevenue < 0) {
    throw new Error("Enter net owner revenue");
  }

  return {
    id: v4(),
    bookingType,
    propertyId,
    customerId,
    bookingSource: parseString(formData.get("bookingSource")?.toString()),
    adultCount,
    childrenCount,
    infantCount,
    checkinDate,
    checkoutDate,
    // bookingCreatorId,
    bookingRemarks: parseString(formData.get("bookingRemarks")?.toString()),
    specialRequests: parseString(formData.get("specialRequests")?.toString()),
    rentalCharge,
    extraGuestCharge,
    ownerDiscount,
    multipleNightsDiscount,
    couponDiscount,
    totalDiscount,
    gstAmount,
    gstPercentage,
    otaCommission,
    paymentGatewayCharge,
    netOwnerRevenue,
    status: parseString(formData.get("status")?.toString()) ?? "Pending", // Add missing status field
  };
}

export function parseCustomerFormData(formData: FormData): CustomerData {
  const firstName = parseString(formData.get("firstName")?.toString());
  const mobileNumber = parseString(formData.get("mobileNumber")?.toString());
  const dob = parseString(formData.get("dob")?.toString());
  const gender = genderEnum.enumValues.find(
    (x) => x === parseString(formData.get("gender")?.toString()),
  );
  let email = parseString(formData.get("email")?.toString());

  if (!firstName) {
    throw new Error("Name missing.");
  }
  if (!gender) {
    throw new Error("Gender missing.");
  }
  if (!dob) {
    throw new Error("Date of birth missing.");
  }
  if (!mobileNumber) {
    throw new Error("Mobile Number missing.");
  }
  if (email) {
    email = email.toLowerCase();
  }

  return {
    id: v4(),
    firstName,
    lastName: parseString(formData.get("lastName")?.toString()),
    mobileNumber,
    dob,
    email,
    gender,
  };
}

export function parseOwnerFormData(formData: FormData): Owner {
  const propertyId = parseString(formData.get("propertyId")?.toString());
  const ownerId = parseString(formData.get("ownerId")?.toString());

  if (!propertyId || propertyId.length === 0) {
    throw new Error("Invalid Property.");
  }
  if (!ownerId || ownerId.length == 0) {
    throw new Error("Invalid User.");
  }

  return { propertyId, ownerId };
}
