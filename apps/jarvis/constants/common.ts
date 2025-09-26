import { Charge, ChargeType, CustomerData, genderOptions } from "@/types";
import { DateTime } from "luxon";

export function sortById(a: { id: string }, b: { id: string }) {
  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

export function sortByDate(a: { _date: Date }, b: { _date: Date }) {
  if (a._date < b._date) return -1;
  if (a._date > b._date) return 1;
  return 0;
}

export function sortByChargeType(a: Charge, b: Charge) {
  if (a.type === b.type) {
    return 0;
  } else if (a.type === ChargeType.RENT) {
    return -1;
  } else if (
    a.type === ChargeType.CHARGE_PER_BOOKING &&
    b.type !== ChargeType.RENT
  ) {
    return -1;
  } else {
    return 1;
  }
}

interface GeneralObject {
  [key: string]: string | number | boolean | null | undefined | GeneralObject;
}

export function checkData(data: GeneralObject) {
  return new Promise((resolve, reject) => {
    Object.keys(data).forEach((key) => {
      if (!data[key]) reject(`Key ${key} is null`);
    });
    resolve(true);
  });
}

export function displayNumber(d: number | null | undefined) {
  if (d === null || d === undefined) return undefined;
  return d.toString();
}

export function parseStringToNumber(d: string): number | null {
  if (d.length === 0) return null;
  const num = Number(d);
  if (Number.isNaN(num)) null;
  return num;
}

export type UpdateCustomerData =
  | { key: "dob"; data: string }
  | { key: keyof Omit<CustomerData, "dob">; data: string };

export function updateCustomer(d: UpdateCustomerData): Partial<CustomerData> {
  if (d.key === "dob") return { dob: d.data };
  if (d.key === "gender") {
    const validGender = genderOptions.find((g) => g === d.data);
    if (!validGender) throw new Error("Invalid gender.");
    return { gender: validGender };
  }
  return { [d.key]: d.data };
}
