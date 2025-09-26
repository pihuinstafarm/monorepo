// This API is to be used by the website only hence we use server time for createdAt and updatedAt
// BUILD ERROR
import type {
  Property,
  ServerSideController,
  DateInfo,
  PropertyControllerDbInterface,
  BankDetail,
  UserRole,
  PropertyData,
  _PropertyData,
  SpecialDateData,
  BlockedDate,
  UserData,
  PropertyApiResponseBody,
  PropertyDataWithRole,
} from "../../types.ts";

import { DateState } from "../../types.ts";

import { db } from "../db/index.ts";
import {
  areas,
  bankDetails,
  blockedDates,
  caretakersOnProperties,
  cities,
  managersOnProperties,
  ownersOnProperties,
  properties,
  propertyTypes,
  specialDates,
  states,
  users,
  bankDetailsOnProperties,
} from "../db/schema.ts";
import { eq, and, gte, lte } from "../db/drizzle-orm.ts";
import { v4 as randomUUID } from "uuid";
import { DateTime } from "luxon";
import {
  propertyFields,
  blockedDateFields,
  specialDateFields,
  _bankFields,
  userFields,
  _propertyFields,
  propertyTypeFields,
} from "../db/fields.ts";
import { BookingController } from "./BookingController.ts";
import { PropertyService } from "@repo/services/property-service";

export class PropertyController
  implements PropertyControllerDbInterface, ServerSideController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }


  async getPropertiesDb(
    role: UserRole | null = null
  ): Promise<PropertyDataWithRole[]> {
    let res = PropertyService.getPropertiesRole(role, this.userId);
    // let res = PropertyService.getPropertiesByUserId(this.userId);
    return res;
  }

  async getPropertyTypesDb(): Promise<
    PropertyApiResponseBody["getPropertyTypes"]
  > {
    const res = await db.select(propertyTypeFields).from(propertyTypes);
    return res;
  }


  async getOnePropertyDb(id: string): Promise<PropertyDataWithRole> {
    let res = PropertyService.getOnePropertyRole(id, this.userId);
    // let res = PropertyService.getOnePropertyById(id); // by default adding role as owner to match PropertyDataWithRole type
    return res;
  }


  async createPropertyDb(
    data: Omit<_PropertyData, "id">
  ): Promise<PropertyDataWithRole> {
    const updatedData = {
      propertyName: data.propertyName,
      propertyCode: data.propertyCode,

      // Explicitly convert null to undefined for optional number/boolean/string fields
      baseGuestCount: data.baseGuestCount ?? undefined,
      maxGuestCount: data.maxGuestCount ?? undefined,

      weekdayPrice: data.weekdayPrice ?? undefined,
      weekdayAdultExtraGuestCharge: data.weekdayAdultExtraGuestCharge ?? undefined,
      weekdayChildExtraGuestCharge: data.weekdayChildExtraGuestCharge ?? undefined,
      weekdayInfantExtraGuestCharge: data.weekdayInfantExtraGuestCharge ?? undefined,
      weekdayBaseGuestCount: data.weekdayBaseGuestCount ?? undefined,
      weekdayDiscount: data.weekdayDiscount ?? undefined,

      weekendPrice: data.weekendPrice ?? undefined,
      weekendAdultExtraGuestCharge: data.weekendAdultExtraGuestCharge ?? undefined,
      weekendChildExtraGuestCharge: data.weekendChildExtraGuestCharge ?? undefined,
      weekendInfantExtraGuestCharge: data.weekendInfantExtraGuestCharge ?? undefined,
      weekendBaseGuestCount: data.weekendBaseGuestCount ?? undefined,
      weekendDiscount: data.weekendDiscount ?? undefined,

      weekendSaturdayPrice: data.weekendSaturdayPrice ?? undefined,
      weekendSaturdayAdultExtraGuestCharge: data.weekendSaturdayAdultExtraGuestCharge ?? undefined,
      weekendSaturdayChildExtraGuestCharge: data.weekendSaturdayChildExtraGuestCharge ?? undefined,
      weekendSaturdayInfantExtraGuestCharge: data.weekendSaturdayInfantExtraGuestCharge ?? undefined,
      weekendSaturdayBaseGuestCount: data.weekendSaturdayBaseGuestCount ?? undefined,
      weekendSaturdayDiscount: data.weekendSaturdayDiscount ?? undefined,

      mondayPrice: data.mondayPrice ?? undefined,
      mondayAdultExtraGuestCharge: data.mondayAdultExtraGuestCharge ?? undefined,
      mondayChildExtraGuestCharge: data.mondayChildExtraGuestCharge ?? undefined,
      mondayInfantExtraGuestCharge: data.mondayInfantExtraGuestCharge ?? undefined,
      mondayBaseGuestCount: data.mondayBaseGuestCount ?? undefined,
      mondayDiscount: data.mondayDiscount ?? undefined,

      tuesdayPrice: data.tuesdayPrice ?? undefined,
      tuesdayAdultExtraGuestCharge: data.tuesdayAdultExtraGuestCharge ?? undefined,
      tuesdayChildExtraGuestCharge: data.tuesdayChildExtraGuestCharge ?? undefined,
      tuesdayInfantExtraGuestCharge: data.tuesdayInfantExtraGuestCharge ?? undefined,
      tuesdayBaseGuestCount: data.tuesdayBaseGuestCount ?? undefined,
      tuesdayDiscount: data.tuesdayDiscount ?? undefined,

      wednesdayPrice: data.wednesdayPrice ?? undefined,
      wednesdayAdultExtraGuestCharge: data.wednesdayAdultExtraGuestCharge ?? undefined,
      wednesdayChildExtraGuestCharge: data.wednesdayChildExtraGuestCharge ?? undefined,
      wednesdayInfantExtraGuestCharge: data.wednesdayInfantExtraGuestCharge ?? undefined,
      wednesdayBaseGuestCount: data.wednesdayBaseGuestCount ?? undefined,
      wednesdayDiscount: data.wednesdayDiscount ?? undefined,

      thursdayPrice: data.thursdayPrice ?? undefined,
      thursdayAdultExtraGuestCharge: data.thursdayAdultExtraGuestCharge ?? undefined,
      thursdayChildExtraGuestCharge: data.thursdayChildExtraGuestCharge ?? undefined,
      thursdayInfantExtraGuestCharge: data.thursdayInfantExtraGuestCharge ?? undefined,
      thursdayBaseGuestCount: data.thursdayBaseGuestCount ?? undefined,
      thursdayDiscount: data.thursdayDiscount ?? undefined,

      fridayPrice: data.fridayPrice ?? undefined,
      fridayAdultExtraGuestCharge: data.fridayAdultExtraGuestCharge ?? undefined,
      fridayChildExtraGuestCharge: data.fridayChildExtraGuestCharge ?? undefined,
      fridayInfantExtraGuestCharge: data.fridayInfantExtraGuestCharge ?? undefined,
      fridayBaseGuestCount: data.fridayBaseGuestCount ?? undefined,
      fridayDiscount: data.fridayDiscount ?? undefined,

      saturdayPrice: data.saturdayPrice ?? undefined,
      saturdayAdultExtraGuestCharge: data.saturdayAdultExtraGuestCharge ?? undefined,
      saturdayChildExtraGuestCharge: data.saturdayChildExtraGuestCharge ?? undefined,
      saturdayInfantExtraGuestCharge: data.saturdayInfantExtraGuestCharge ?? undefined,
      saturdayBaseGuestCount: data.saturdayBaseGuestCount ?? undefined,
      saturdayDiscount: data.saturdayDiscount ?? undefined,

      sundayPrice: data.sundayPrice ?? undefined,
      sundayAdultExtraGuestCharge: data.sundayAdultExtraGuestCharge ?? undefined,
      sundayChildExtraGuestCharge: data.sundayChildExtraGuestCharge ?? undefined,
      sundayInfantExtraGuestCharge: data.sundayInfantExtraGuestCharge ?? undefined,
      sundayBaseGuestCount: data.sundayBaseGuestCount ?? undefined,
      sundayDiscount: data.sundayDiscount ?? undefined,

      daywisePrice: data.daywisePrice ?? undefined,
      isDisabled: data.isDisabled ?? undefined,

      bedroomCount: data.bedroomCount ?? undefined,
      bathroomCount: data.bathroomCount ?? undefined,
      doubleBedCount: data.doubleBedCount ?? undefined,
      singleBedCount: data.singleBedCount ?? undefined,
      mattressCount: data.mattressCount ?? undefined,

      bookingType: data.bookingType ?? undefined,
      defaultGstPercentage: data.defaultGstPercentage ?? undefined,
      checkinTime: data.checkinTime ?? undefined,
      checkoutTime: data.checkoutTime ?? undefined,

      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
      mapLink: data.mapLink ?? undefined,

      address: data.address ?? undefined,
      areaId: data.areaId ?? undefined,
      cityId: data.cityId ?? undefined,
      stateId: data.stateId ?? undefined,
      pincode: data.pincode ?? undefined,

      propertyTypeId: data.propertyTypeId ?? undefined,

      heading: "",
      allowCallBooking: false,
      allowEnquiry: false,
      allowOnlineBooking: false,
      commissionPercentage: 0,
      securityDposit: 0,
      showOnInstafarms: true,
      weight: 0,
      faqs: [],
      meta: {},
      sections: [],
    };

    const res = await PropertyService.createProperty2(updatedData, this.userId);
    // const propertyId = res!.id;
    const propertyId = res;
    console.log("Created Property ID:", propertyId);

    // return await PropertyService.getOnePropertyRole(propertyId, this.userId);
    return await PropertyService.getOnePropertyById(propertyId);// by default adding role as owner to match PropertyDataWithRole type
  }


  async editPropertyDetailDb(
    _id: string,
    _data: Partial<_PropertyData>
  ): Promise<PropertyDataWithRole> {
    type CleanedUpdateData = Partial<Omit<_PropertyData, 'id'>>;

    const updatedData: CleanedUpdateData = {
      // Property Detail
      propertyName: _data.propertyName ?? undefined, // Only include if not null
      propertyCode: _data.propertyCode ?? undefined,
      baseGuestCount: _data.baseGuestCount ?? undefined,
      maxGuestCount: _data.maxGuestCount ?? undefined,

      // Day wise price and charges
      weekdayPrice: _data.weekdayPrice ?? undefined,
      weekdayAdultExtraGuestCharge: _data.weekdayAdultExtraGuestCharge ?? undefined,
      weekdayChildExtraGuestCharge: _data.weekdayChildExtraGuestCharge ?? undefined,
      weekdayInfantExtraGuestCharge: _data.weekdayInfantExtraGuestCharge ?? undefined,
      weekdayBaseGuestCount: _data.weekdayBaseGuestCount ?? undefined,
      weekdayDiscount: _data.weekdayDiscount ?? undefined,

      weekendPrice: _data.weekendPrice ?? undefined,
      weekendAdultExtraGuestCharge: _data.weekendAdultExtraGuestCharge ?? undefined,
      weekendChildExtraGuestCharge: _data.weekendChildExtraGuestCharge ?? undefined,
      weekendInfantExtraGuestCharge: _data.weekendInfantExtraGuestCharge ?? undefined,
      weekendBaseGuestCount: _data.weekendBaseGuestCount ?? undefined,
      weekendDiscount: _data.weekendDiscount ?? undefined,

      weekendSaturdayPrice: _data.weekendSaturdayPrice ?? undefined,
      weekendSaturdayAdultExtraGuestCharge: _data.weekendSaturdayAdultExtraGuestCharge ?? undefined,
      weekendSaturdayChildExtraGuestCharge: _data.weekendSaturdayChildExtraGuestCharge ?? undefined,
      weekendSaturdayInfantExtraGuestCharge: _data.weekendSaturdayInfantExtraGuestCharge ?? undefined,
      weekendSaturdayBaseGuestCount: _data.weekendSaturdayBaseGuestCount ?? undefined,
      weekendSaturdayDiscount: _data.weekendSaturdayDiscount ?? undefined,

      mondayPrice: _data.mondayPrice ?? undefined,
      mondayAdultExtraGuestCharge: _data.mondayAdultExtraGuestCharge ?? undefined,
      mondayChildExtraGuestCharge: _data.mondayChildExtraGuestCharge ?? undefined,
      mondayInfantExtraGuestCharge: _data.mondayInfantExtraGuestCharge ?? undefined,
      mondayBaseGuestCount: _data.mondayBaseGuestCount ?? undefined,
      mondayDiscount: _data.mondayDiscount ?? undefined,

      tuesdayPrice: _data.tuesdayPrice ?? undefined,
      tuesdayAdultExtraGuestCharge: _data.tuesdayAdultExtraGuestCharge ?? undefined,
      tuesdayChildExtraGuestCharge: _data.tuesdayChildExtraGuestCharge ?? undefined,
      tuesdayInfantExtraGuestCharge: _data.tuesdayInfantExtraGuestCharge ?? undefined,
      tuesdayBaseGuestCount: _data.tuesdayBaseGuestCount ?? undefined,
      tuesdayDiscount: _data.tuesdayDiscount ?? undefined,

      wednesdayPrice: _data.wednesdayPrice ?? undefined,
      wednesdayAdultExtraGuestCharge: _data.wednesdayAdultExtraGuestCharge ?? undefined,
      wednesdayChildExtraGuestCharge: _data.wednesdayChildExtraGuestCharge ?? undefined,
      wednesdayInfantExtraGuestCharge: _data.wednesdayInfantExtraGuestCharge ?? undefined,
      wednesdayBaseGuestCount: _data.wednesdayBaseGuestCount ?? undefined,
      wednesdayDiscount: _data.wednesdayDiscount ?? undefined,

      thursdayPrice: _data.thursdayPrice ?? undefined,
      thursdayAdultExtraGuestCharge: _data.thursdayAdultExtraGuestCharge ?? undefined,
      thursdayChildExtraGuestCharge: _data.thursdayChildExtraGuestCharge ?? undefined,
      thursdayInfantExtraGuestCharge: _data.thursdayInfantExtraGuestCharge ?? undefined,
      thursdayBaseGuestCount: _data.thursdayBaseGuestCount ?? undefined,
      thursdayDiscount: _data.thursdayDiscount ?? undefined,

      fridayPrice: _data.fridayPrice ?? undefined,
      fridayAdultExtraGuestCharge: _data.fridayAdultExtraGuestCharge ?? undefined,
      fridayChildExtraGuestCharge: _data.fridayChildExtraGuestCharge ?? undefined,
      fridayInfantExtraGuestCharge: _data.fridayInfantExtraGuestCharge ?? undefined,
      fridayBaseGuestCount: _data.fridayBaseGuestCount ?? undefined,
      fridayDiscount: _data.fridayDiscount ?? undefined,

      saturdayPrice: _data.saturdayPrice ?? undefined,
      saturdayAdultExtraGuestCharge: _data.saturdayAdultExtraGuestCharge ?? undefined,
      saturdayChildExtraGuestCharge: _data.saturdayChildExtraGuestCharge ?? undefined,
      saturdayInfantExtraGuestCharge: _data.saturdayInfantExtraGuestCharge ?? undefined,
      saturdayBaseGuestCount: _data.saturdayBaseGuestCount ?? undefined,
      saturdayDiscount: _data.saturdayDiscount ?? undefined,

      sundayPrice: _data.sundayPrice ?? undefined,
      sundayAdultExtraGuestCharge: _data.sundayAdultExtraGuestCharge ?? undefined,
      sundayChildExtraGuestCharge: _data.sundayChildExtraGuestCharge ?? undefined,
      sundayInfantExtraGuestCharge: _data.sundayInfantExtraGuestCharge ?? undefined,
      sundayBaseGuestCount: _data.sundayBaseGuestCount ?? undefined,
      sundayDiscount: _data.sundayDiscount ?? undefined,

      // day wise flag
      daywisePrice: _data.daywisePrice ?? undefined,
      isDisabled: _data.isDisabled ?? undefined,

      // room details
      bedroomCount: _data.bedroomCount ?? undefined,
      bathroomCount: _data.bathroomCount ?? undefined,
      doubleBedCount: _data.doubleBedCount ?? undefined,
      singleBedCount: _data.singleBedCount ?? undefined,
      mattressCount: _data.mattressCount ?? undefined,

      // booking defaults
      bookingType: _data.bookingType ?? undefined,
      defaultGstPercentage: _data.defaultGstPercentage ?? undefined,
      checkinTime: _data.checkinTime ?? undefined,
      checkoutTime: _data.checkoutTime ?? undefined,

      // location
      latitude: _data.latitude ?? undefined,
      longitude: _data.longitude ?? undefined,
      mapLink: _data.mapLink ?? undefined,

      // address
      address: _data.address ?? undefined,
      areaId: _data.areaId ?? undefined,
      cityId: _data.cityId ?? undefined,
      stateId: _data.stateId ?? undefined,
      pincode: _data.pincode ?? undefined,

      propertyTypeId: _data.propertyTypeId ?? undefined,
    };

    const finalUpdateData = Object.fromEntries(
      Object.entries(updatedData).filter(([, value]) => value !== undefined)
    );

    let res = await PropertyService.updateProperty2(_id, finalUpdateData, this.userId);
    // const propertyId = res!.id;
    const propertyId = res;
    // return await PropertyService.getOnePropertyRole(propertyId, this.userId);
    return await PropertyService.getOnePropertyById(propertyId);// by default adding role as owner to match PropertyDataWithRole type
  }

  async getCustomPricingDb(
    propertyId: string,
    month: number,
    year: number
  ): Promise<SpecialDateData[]> {
    let res = PropertyService.getCustomPricing(propertyId, month, year);
    return res;
  }

  async addCustomPricingDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null,
    price: number
  ) {
    let res = PropertyService.addCustomPricing(propertyId, _startDate, _endDate, price, this.userId);
  }


  async getBlockedDatesDb(
    propertyId: string,
    month: number,
    year: number
  ): Promise<BlockedDate[]> {
    let res = PropertyService.getBlockedDates(propertyId, month, year);
    return res;
  }

  async blockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ) {
    let res = PropertyService.blockDates(propertyId, _startDate, _endDate, this.userId);
  }

  async unblockDatesDb(
    propertyId: string,
    _startDate: string | null,
    _endDate: string | null
  ) {
    let res = PropertyService.unblockDates(propertyId, _startDate, _endDate, this.userId);
  }

  async getDateStatusDb(
    propertyId: string,
    year: number,
    month: number
  ): Promise<DateInfo[]> {
    let res = PropertyService.getDateStatus(propertyId, year, month, this.userId);
    return res;
  }

  async getBankDetailsDb() {
    let res = PropertyService.getBankDetails(this.userId);
    return res;
  }


  async saveBankDetailsDb(data: BankDetail[]): Promise<BankDetail[]> {
    let res = PropertyService.saveBankDetails(data, this.userId);
    return res;
  }

  async getPropertyOwners(propertyId: string): Promise<UserData[]> {
    let res = PropertyService.getPropertyOwners(propertyId);
    return res;
  }

  async addPropertyOwner(
    propertyId: string,
    _ownerPhoneNumber: string
  ): Promise<UserData[]> {
    const isOwner = await PropertyService.isOwner(propertyId, this.userId);
    let res = PropertyService.addPropertyOwner(propertyId, _ownerPhoneNumber, this.userId);
    return res;
  }

  async removePropertyOwner(
    propertyId: string,
    ownerId: string
  ): Promise<UserData[]> {
    let res = PropertyService.removePropertyOwner(propertyId, ownerId, this.userId);
    return res;
  }

  async getPropertyManagers(propertyId: string): Promise<UserData[]> {
    let res = PropertyService.getPropertyManagers(propertyId);
    return res;
  }

  async addPropertyManager(
    propertyId: string,
    _managerPhoneNumber: string
  ): Promise<UserData[]> {
    let res = PropertyService.addPropertyManager(propertyId, _managerPhoneNumber, this.userId);
    return res;
  }

  async removePropertyManager(
    propertyId: string,
    managerId: string
  ): Promise<UserData[]> {
    let res = PropertyService.removePropertyManager(propertyId, managerId, this.userId);
    return res;
  }

  async getPropertyCaretakers(propertyId: string): Promise<UserData[]> {
    let res = PropertyService.getPropertyCaretakers(propertyId);
    return res;
  }

  async addPropertyCaretaker(
    propertyId: string,
    _caretakerPhoneNumber: string
  ): Promise<UserData[]> {
    let res = PropertyService.addPropertyCaretaker(propertyId, _caretakerPhoneNumber, this.userId);
    return res;
  }

  async removePropertyCaretaker(
    propertyId: string,
    caretakerId: string
  ): Promise<UserData[]> {
    let res = PropertyService.removePropertyCaretaker(propertyId, caretakerId, this.userId);
    return res;
  }
}
