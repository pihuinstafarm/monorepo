import { DateTime } from "luxon";

export interface Owner {
  id: string;
  name: string;
  email: string;
}

export interface Timestamps {
  createdAt: Date;
  updatedAt: Date;
}

export interface Property extends DefaultPricing {
  id: string;
  title: string;
  propertyType: string | null;
  guestLimit: number | null;
}

export interface PropertyWithTimestamps extends Property, Timestamps {}

export interface DefaultPricing {
  weekdayPrice: number | null;
  weekendPrice: number | null;
  mondayPrice: number | null;
  tuesdayPrice: number | null;
  wednesdayPrice: number | null;
  thursdayPrice: number | null;
  fridayPrice: number | null;
  saturdayPrice: number | null;
  sundayPrice: number | null;
  daywisePrice: boolean;
}

export interface DefaultPricingWithTimestamps
  extends DefaultPricing,
    Timestamps {}

export interface PropertyPricing {
  default: DefaultPricing;
  custom: CustomPricing[];
}

export interface CustomPricing {
  id: string;
  price: number;
  startDate: DateObject;
  endDate: DateObject;
}

export interface CustomPricingWithTimestamps
  extends CustomPricing,
    Timestamps {}

export interface TaxOption {
  id: string;
  tax: number;
  minBookingAmount: number;
  maxBookingAmount: number;
}

export interface TaxOptionWithTimestamps extends TaxOption, Timestamps {}

export function parseCharge(data: string): ChargeType {
  return data === "RENT"
    ? ChargeType.RENT
    : data === "TAX"
      ? ChargeType.TAX
      : ChargeType.CHARGE_PER_BOOKING;
}

export function isTaxable(c: Charge) {
  return c.type !== ChargeType.TAX;
}

export enum ChargeType {
  RENT = "RENT",
  TAX = "TAX",
  CHARGE_PER_BOOKING = "CHARGE_PER_BOOKING",
}
export interface Charge {
  id: string;
  title: string;
  amount: number;
  isRefundable: boolean;
  type: ChargeType;
}

export interface ChargeWithTax extends Charge {
  isTaxable: boolean;
}

export interface ChargeWithTimestamps extends Charge, Timestamps {}

export interface CustomFeesData {
  id: string;
  title: string;
  price: number | null;
  freeGuestLimit: number | null;
  isPerGuest: boolean;
}

export interface CustomFeesDataWithTimestamps
  extends CustomFeesData,
    Timestamps {}

export interface BlockedDate {
  blockedDate: DateObject;
}

export interface BlockedDateWithTimestamps extends BlockedDate, Timestamps {}

export interface DateInfo {
  price: number | null;
  status: DateState;
}

export enum DateState {
  IDLE,
  BOOKED,
  BLOCKED,
  HIDDEN,
  LOADING,
}

export enum DateSelectionState {
  NONE,
  START,
  END,
  MIDDLE,
  SINGLE,
}

export const weekdayInitials = ["M", "T", "W", "T", "F", "S", "S"];

export interface BankDetail {
  id: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  nickname: string;
  ifsc: string;
}

export interface TimestampsFromSQL {
  createdAt: string;
  updatedAt: string;
}

export interface BankDetailsWithTimestampsFromSQL
  extends BankDetail,
    TimestampsFromSQL {}

export interface BankDetailWithTimestamps extends BankDetail, Timestamps {}

export interface DateObject {
  year?: number;
  month?: number;
  day?: number;
}

export interface DatetimeObject extends DateObject {
  hour?: number;
  minute?: number;
  second?: number;
}

export function parseDateObject(obj: DateObject | DatetimeObject): Date {
  if (typeof obj === "string") {
    return new Date(obj);
  }
  return DateTime.fromObject({ ...obj }, { zone: "UTC" })
    .startOf("day")
    .toJSDate();
}

export function createDateObject(_date: Date): DatetimeObject {
  const date = DateTime.fromJSDate(_date);
  return date.startOf("day").toObject();
}
