import { db } from "@repo/db/db";
import { and, between, desc, eq, gte, inArray, isNotNull, isNull, lt, lte, not, or, sql } from "@repo/db/drizzle-orm";
import {
  _paymentFields,
  bookingFields
} from "@repo/db/fields";
import * as s from "@repo/db/schema";
import type { BookingType, User } from "@repo/db/types";
import type {
  _BookingData,
  BookingData,
  // transactionTypeOptions,
  UserRole
} from "@repo/jarvis-types";
import { like } from "drizzle-orm/pg-core/expressions";
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { DateTime } from "luxon";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { v4 } from "uuid";
import { config } from "./config/env.ts";
import { IMAGES } from "./constants/images.ts";
import { EmailService } from "./notifications/email-service.ts";
import { WhatsappService } from "./notifications/whatsapp-service.ts";
import { PropertyService } from "./property-service.ts"; // BUILD ERROR

type CustomerDataDBFields = typeof s.customers.$inferSelect;
type PropertyDataDBFields = typeof s.properties.$inferSelect;
type BookingDataDBFields = typeof s.bookings.$inferSelect;
// type EnquiryDataDBFields = typeof s.enquiries.$inferSelect;

export interface BookingCalculationInput {
  propertyId: string;
  checkinDate: Date;
  checkoutDate: Date;
  adultCount: number;
  childrenCount: number;
  infantCount: number;
  couponCode?: string;
}

export interface BookingCalculationResult {
  rentalCharge: number;
  extraGuestCharge: number;
  ownerDiscount: number;
  multipleNightsDiscount: number;
  couponDiscount: number;
  totalDiscount: number;
  gstAmount: number;
  gstPercentage: number;
  otaCommission: number;
  paymentGatewayCharge: number;
  netOwnerRevenue: number;
  bookingDays: number;
  finalAmount: number;
  PriceBreakDown?: any;
  daysPrice?: any[];
}

export interface RefundPlan {
  refund: number;
  pdfheading: string;
  heading: string;
  value: string;
}

export type AdminPaymentInput = {
  transactionType: "Credit" | "Debit";
  amount: number;
  paymentDate: string;
  referencePersonId: string | null;
  paymentType: "Security Deposit" | "Rent";
  paymentMode: "Cash" | "Online";
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountHolderName: string | null;
  bankIfsc: string | null;
  bankNickname: string | null;
};

type Days =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";


// need to check how to use
const sitelogo = IMAGES.SITE_LOGO;
const signatureImg = IMAGES.SIGNATURE_IMG;

// Import service account keys
import devServiceAccount from "../serviceAccountKey.dev.json" with { type: "json" };
import prodServiceAccount from "../serviceAccountKey.prod.json" with { type: "json" };

const env = process.env.NODE_ENV;
let serviceAccount: any;
let storageBucketName: string;

if (env == 'dev') {
  //var RazorPayAppKey = 'rzp_test_VKVbmWeU2WLj5E';
  //var RazorPaySecretKey = 'Em86aUIyJBFSBrWazl2rCFxd';
  // var RazorPayAppKey = 'rzp_live_BdviSb4ooqEWnd';
  // var RazorPaySecretKey = 'gPEBYuYV149dB9q8tYfi7U2o';
  serviceAccount = devServiceAccount;
  storageBucketName = 'jarvis-a6aba.appspot.com';
} else {
  // var RazorPayAppKey = 'rzp_live_BdviSb4ooqEWnd';
  // var RazorPaySecretKey = 'gPEBYuYV149dB9q8tYfi7U2o';
  serviceAccount = prodServiceAccount;
  storageBucketName = 'jarvis-a6aba.appspot.com';
}

let adminPDF: any;
if (!getApps().find(app => app.name === 'adminPDF')) {
  adminPDF = initializeApp({
    credential: cert(serviceAccount),
    storageBucket: storageBucketName,
  }, 'adminPDF');
} else {
  adminPDF = getApps().find(app => app.name === 'adminPDF');
}



//   const adminPDF = admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
//   storageBucket: storageBucketName,
// }, 'adminPDF');

// ✅ Correct: reference the named app instance
// const bucket = adminPDF.storage().bucket();
const bucket = getStorage(adminPDF).bucket();




export class BookingService {

  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // UTILITY FUNCTIONS

  /**
 * Get property URL for email
 */
  static getPropertyUrl(url: string): string {
    return (
      url
        .toLowerCase()
        .replace(/%20| /g, "-")
        .replace(/[^a-z0-9/-]+/g, "")
        .replace(/\/+/g, "/")
        .replace(/-+/g, "-")
        .replace(/\/-|-\/|^-|-$/g, "") + ".html"
    );
  }

  static getCurrency = (amount: any) => {
    return new Intl.NumberFormat().format(parseFloat(amount))
  }

  static convertToAmPm = (time24: any) => {
    if (time24) {
      // Split the input time string into hours and minutes
      let [hours, minutes] = time24.split(":").map(Number);

      // Determine AM or PM
      let amPm = hours >= 12 ? "PM" : "AM";

      // Convert to 12-hour format
      hours = hours % 12 || 12;

      // Format the result
      return `${hours}:${String(minutes).padStart(2, "0")} ${amPm}`;
    } else {
      return time24
    }
  }

  static getFormattedDate = (dateStringBH: any) => {
    let dateString = new Date(dateStringBH)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
    return dayNames[dateString.getDay()] + ', ' + dateString.toLocaleString('default', { month: 'short' }) + ' ' + dateString.getDate().toString().padStart(2, '0') + ' ' + dateString.getFullYear()

  }

  static getFormattedDateTime = (dateStringBH: string | number | Date) => {
    let dateString = new Date(dateStringBH)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
    let hours = dateString.getHours();
    const minutes = dateString.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');

    return dayNames[dateString.getDay()] + ', ' + dateString.toLocaleString('default', { month: 'short' }) + ' ' + dateString.getDate().toString().padStart(2, '0') + ' ' + dateString.getFullYear() + ', ' + hours + ':' + formattedMinutes + ' ' + ampm
  }

  static getFormattedDateNoDay = (dateString: any) => {
    let date = new Date(new Date(dateString));
    let formattedDate = date.getDate() + ' ' + date.toLocaleString('default', { month: 'short' }) + ' ' + date.getFullYear()
    return formattedDate
  }


  static getBeforeDate = (startdate: any, days: any) => {
    let d = new Date(startdate)
    d.setDate(d.getDate() - days);
    let dateDIff = this.datediff(new Date(), d);

    if (dateDIff) {
      return false
    } else {

      if (dateDIff > 1) {
        let getBH = this.getFormattedDateNoDay(d)
        return getBH
      } else if (dateDIff >= -1) {
        let getBH = this.getFormattedDateNoDay(d)
        return getBH
      } else {
        return false
      }
    }
  }


  static getBookingDays = (checkinDate: Date, checkoutDate: Date): Days[] => {
    const days: Days[] = [];
    const currentDate = new Date(checkinDate);
    while (currentDate < checkoutDate) {
      const day = currentDate.toLocaleString("en-US", { weekday: "long" });
      days.push(day.toLowerCase() as Days);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return days;
  };

  /**
   * Format date to YYYY-MM-DD
   */
  static formatDate(date: Date | string): string {
    // const d = date instanceof Date ? date : new Date(date);
    // return d.toISOString().split("T")[0]!;
    if (typeof date === 'string') {
      // If it's already a string, assume it's in SQL format and use it directly
      return date.split('T')[0]!;
    }
    // For Date objects, use Luxon for consistent timezone handling
    return DateTime.fromJSDate(date).toSQLDate()!;
  }

  /**
   * Calculate date difference in days
   */
  static datediff(first: Date, second: Date): number {
    return Math.round(
      (second.getTime() - first.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  /**
   * Generate all dates between start and end date
   */
  static getAllDates(
    start: string | Date,
    end: string | Date
  ): Array<{ day: string; date: string }> {
    const daysList = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const datesArray: Array<{ day: string; date: string }> = [];

    for (
      const dt = new Date(start);
      dt < new Date(end);
      dt.setDate(dt.getDate() + 1)
    ) {
      const dateStr = new Date(dt);
      datesArray.push({
        day: daysList[dateStr.getDay()]!,
        date: this.formatDate(dateStr),
      });
    }
    return datesArray;
  }

  /**
   * Calculate booking pricing and charges
   */
  static async calculateBookingCharges(
    input: BookingCalculationInput
  ): Promise<BookingCalculationResult> {
    console.log('🚀 STARTED FUNCTION 2 - calculateBookingCharges');
    console.log('💰 Calculation input:', {
      propertyId: input.propertyId,
      checkinDate: input.checkinDate,
      checkoutDate: input.checkoutDate,
      adultCount: input.adultCount,
      childrenCount: input.childrenCount,
      infantCount: input.infantCount,
      couponCode: input.couponCode
    });
    const [property] = await db
      .select()
      .from(s.properties)
      .where(eq(s.properties.id, input.propertyId))
      .limit(1);

    if (!property) {
      throw new Error("Property not found");
    }

    const checkinDate = new Date(input.checkinDate);
    const checkoutDate = new Date(input.checkoutDate);
    const bookingDays = Math.ceil(
      (checkoutDate.getTime() - checkinDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (bookingDays <= 0) {
      throw new Error("Invalid date range");
    }

    const specialDates = await db
      .select()
      .from(s.specialDates)
      .where(
        and(
          eq(s.specialDates.propertyId, input.propertyId),
          between(
            s.specialDates.date,
            this.formatDate(checkinDate),
            this.formatDate(checkoutDate)
          )
        )
      );

    const specialDatesMap = new Map(specialDates.map((sd) => [sd.date, sd]));

    let totalDaysPrice = 0;
    let totalExtraPrice = 0;
    let totalDiscount = 0;
    let daysPrice: any[] = [];

    const adultCount = input.adultCount;
    const childrenCount = input.childrenCount;
    const guestCount = adultCount + childrenCount;

    for (let i = 0; i < bookingDays; i++) {
      const currentDate = new Date(checkinDate);
      currentDate.setDate(currentDate.getDate() + i);
      const dayOfWeek = currentDate.getDay();
      const formattedDate = this.formatDate(currentDate);

      const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const dayName = dayNames[dayOfWeek];

      let dayPrice = 0;
      let dayBaseGuestCount = 0;
      let dayAdultExtraCharge = 0;
      let dayChildExtraCharge = 0;
      let dayInfantExtraCharge = 0;
      let ownerDiscount = 0;

      const specialDate = specialDatesMap.get(formattedDate);
      if (specialDate) {
        dayPrice = specialDate.price || 0;
        dayBaseGuestCount = specialDate.baseGuestCount || 0;
        dayAdultExtraCharge = specialDate.adultExtraGuestCharge || 0;
        dayChildExtraCharge = specialDate.childExtraGuestCharge || 0;
        dayInfantExtraCharge = specialDate.infantExtraGuestCharge || 0;
        ownerDiscount = specialDate.discount || 0;
      } else if (property.daywisePrice) {
        switch (dayOfWeek) {
          case 0: // Sunday
            dayPrice = property.sundayPrice || 0;
            dayBaseGuestCount = property.sundayBaseGuestCount || 0;
            dayAdultExtraCharge = property.sundayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.sundayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.sundayInfantExtraGuestCharge || 0;
            ownerDiscount = property.sundayDiscount || 0;
            break;
          case 1: // Monday
            dayPrice = property.mondayPrice || 0;
            dayBaseGuestCount = property.mondayBaseGuestCount || 0;
            dayAdultExtraCharge = property.mondayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.mondayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.mondayInfantExtraGuestCharge || 0;
            ownerDiscount = property.mondayDiscount || 0;
            break;
          case 2: // Tuesday
            dayPrice = property.tuesdayPrice || 0;
            dayBaseGuestCount = property.tuesdayBaseGuestCount || 0;
            dayAdultExtraCharge = property.tuesdayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.tuesdayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.tuesdayInfantExtraGuestCharge || 0;
            ownerDiscount = property.tuesdayDiscount || 0;
            break;
          case 3: // Wednesday
            dayPrice = property.wednesdayPrice || 0;
            dayBaseGuestCount = property.wednesdayBaseGuestCount || 0;
            dayAdultExtraCharge = property.wednesdayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.wednesdayChildExtraGuestCharge || 0;
            dayInfantExtraCharge =
              property.wednesdayInfantExtraGuestCharge || 0;
            ownerDiscount = property.wednesdayDiscount || 0;
            break;
          case 4: // Thursday
            dayPrice = property.thursdayPrice || 0;
            dayBaseGuestCount = property.thursdayBaseGuestCount || 0;
            dayAdultExtraCharge = property.thursdayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.thursdayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.thursdayInfantExtraGuestCharge || 0;
            ownerDiscount = property.thursdayDiscount || 0;
            break;
          case 5: // Friday
            dayPrice = property.fridayPrice || 0;
            dayBaseGuestCount = property.fridayBaseGuestCount || 0;
            dayAdultExtraCharge = property.fridayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.fridayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.fridayInfantExtraGuestCharge || 0;
            ownerDiscount = property.fridayDiscount || 0;
            break;
          case 6: // Saturday
            dayPrice = property.saturdayPrice || 0;
            dayBaseGuestCount = property.saturdayBaseGuestCount || 0;
            dayAdultExtraCharge = property.saturdayAdultExtraGuestCharge || 0;
            dayChildExtraCharge = property.saturdayChildExtraGuestCharge || 0;
            dayInfantExtraCharge = property.saturdayInfantExtraGuestCharge || 0;
            ownerDiscount = property.saturdayDiscount || 0;
            break;
        }
      } else {
        // Use weekday/weekend/Saturday pricing (like old controller)
        if (dayOfWeek === 6) {
          // Saturday - special weekend pricing
          dayPrice =
            property.weekendSaturdayPrice || property.weekendPrice || 0;
          dayBaseGuestCount =
            property.weekendSaturdayBaseGuestCount ||
            property.weekendBaseGuestCount ||
            0;
          dayAdultExtraCharge =
            property.weekendSaturdayAdultExtraGuestCharge ||
            property.weekendAdultExtraGuestCharge ||
            0;
          dayChildExtraCharge =
            property.weekendSaturdayChildExtraGuestCharge ||
            property.weekendChildExtraGuestCharge ||
            0;
          dayInfantExtraCharge =
            property.weekendSaturdayInfantExtraGuestCharge ||
            property.weekendInfantExtraGuestCharge ||
            0;
          ownerDiscount =
            property.weekendSaturdayDiscount || property.weekendDiscount || 0;
        } else if (dayOfWeek === 5 || dayOfWeek === 0) {
          // Friday & Sunday - weekend pricing
          dayPrice = property.weekendPrice || 0;
          dayBaseGuestCount = property.weekendBaseGuestCount || 0;
          dayAdultExtraCharge = property.weekendAdultExtraGuestCharge || 0;
          dayChildExtraCharge = property.weekendChildExtraGuestCharge || 0;
          dayInfantExtraCharge = property.weekendInfantExtraGuestCharge || 0;
          ownerDiscount = property.weekendDiscount || 0;
        } else {
          // Monday to Thursday - weekday pricing
          dayPrice = property.weekdayPrice || 0;
          dayBaseGuestCount = property.weekdayBaseGuestCount || 0;
          dayAdultExtraCharge = property.weekdayAdultExtraGuestCharge || 0;
          dayChildExtraCharge = property.weekdayChildExtraGuestCharge || 0;
          dayInfantExtraCharge = property.weekdayInfantExtraGuestCharge || 0;
          ownerDiscount = property.weekdayDiscount || 0;
        }
      }

      let extraGuestAdults = 0;
      let extraGuestPriceAdults = 0;
      let extraGuestChild = 0;
      let extraGuestPriceChild = 0;

      if (guestCount > dayBaseGuestCount) {
        const extraAdult = Math.max(0, adultCount - dayBaseGuestCount);
        extraGuestAdults = extraAdult;

        if (extraAdult > 0) {
          extraGuestPriceAdults = dayAdultExtraCharge;
        }

        const extraChild = Math.max(
          0,
          guestCount - dayBaseGuestCount - extraAdult
        );
        extraGuestChild = extraChild;

        if (extraChild > 0) {
          extraGuestPriceChild = dayChildExtraCharge;
        }
      }

      const dayExtraPrice =
        extraGuestAdults * extraGuestPriceAdults +
        extraGuestChild * extraGuestPriceChild;

      const dayBasePrice = dayPrice + dayExtraPrice;

      const instafarmsDiscount = property.commissionPercentage || 0;
      const totalDayDiscount = ownerDiscount + instafarmsDiscount;
      const dayDiscountAmount = dayBasePrice * (totalDayDiscount / 100);

      totalDaysPrice += dayPrice;
      totalExtraPrice += dayExtraPrice;
      totalDiscount += dayDiscountAmount;

      daysPrice.push({
        day: dayName,
        date: formattedDate,
        price: dayPrice,
        extraGuestAdults,
        extraGuestPriceAdults,
        extraGuestChild,
        extraGuestPriceChild,
        ownerDiscount,
        instafarmsDiscount,
        dayBasePrice,
        dayDiscountAmount,
      });
    }

    const totalPriceOriginal = totalDaysPrice + totalExtraPrice;

    const discountPlans = await db
      .select({
        discountPlan: s.discountPlans,
        discountValue: s.discountPlansValues,
      })
      .from(s.propertyDiscountPlans)
      .leftJoin(
        s.discountPlans,
        eq(s.propertyDiscountPlans.discountPlanId, s.discountPlans.id)
      )
      .leftJoin(
        s.discountPlansValues,
        eq(s.discountPlans.id, s.discountPlansValues.discountPlanId)
      )
      .where(
        and(
          eq(s.propertyDiscountPlans.propertyId, input.propertyId),
          eq(s.discountPlans.isActive, true)
        )
      );

    let multipleNightsDiscount = 0;
    let applicableDiscountPercentage = 0;

    for (const plan of discountPlans) {
      if (plan.discountValue && bookingDays >= plan.discountValue.minDays) {
        const discountPercentage = parseFloat(
          plan.discountValue.discountPercentage?.toString() || "0"
        );
        if (discountPercentage > applicableDiscountPercentage) {
          applicableDiscountPercentage = discountPercentage;
        }
      }
    }

    multipleNightsDiscount =
      (totalPriceOriginal * applicableDiscountPercentage) / 100;

    let couponDiscount = 0;
    if (input.couponCode) {
      const couponResult = await this.validateCoupon(
        input.couponCode,
        totalPriceOriginal - totalDiscount - multipleNightsDiscount,
        input.propertyId
      );
      if (couponResult.valid) {
        couponDiscount = couponResult.discount;
      }
    }

    const allDiscounts =
      totalDiscount + multipleNightsDiscount + couponDiscount;
    const subtotal = totalPriceOriginal - allDiscounts;

    // Calculate GST
    const gstPercentage = property.defaultGstPercentage ?? 18;
    const gstAmount = (subtotal * gstPercentage) / 100;

    // Calculate commissions and charges
    const otaCommission =
      ((property.commissionPercentage || 0) * subtotal) / 100;
    const paymentGatewayCharge = subtotal * 0.02; // 2% payment gateway charge

    const finalAmount = subtotal + gstAmount;
    const netOwnerRevenue = finalAmount - otaCommission - paymentGatewayCharge;

    return {
      rentalCharge: totalDaysPrice,
      extraGuestCharge: totalExtraPrice,
      ownerDiscount: totalDiscount,
      multipleNightsDiscount,
      couponDiscount,
      totalDiscount: allDiscounts,
      gstAmount,
      gstPercentage,
      otaCommission,
      paymentGatewayCharge,
      netOwnerRevenue,
      bookingDays,
      finalAmount,
    };
  }

  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // BOOKING FUNCTIONS

  /**
   * Get refund plans for a booking
   */
  static async getRefundPlans(
    propertyId: string,
    checkinDate: Date,
    bookingDays: number
  ): Promise<RefundPlan[]> {
    const refundPlans: RefundPlan[] = [];

    const cancellationPlans = await db
      .select({
        cancellationPlan: s.cancellationPlans,
        cancellationRule: s.cancellationPercentages,
      })
      .from(s.propertyCancellationPlans)
      .leftJoin(
        s.cancellationPlans,
        eq(
          s.propertyCancellationPlans.cancellationPlanId,
          s.cancellationPlans.id
        )
      )
      .leftJoin(
        s.cancellationPercentages,
        eq(s.cancellationPlans.id, s.cancellationPercentages.cancellationPlanId)
      )
      .where(
        and(
          eq(s.propertyCancellationPlans.propertyId, propertyId),
          eq(s.cancellationPlans.isActive, true)
        )
      );

    if (cancellationPlans.length === 0) {
      refundPlans.push({
        refund: 0,
        pdfheading: "On your selected dates",
        heading: "0% Refund - No cancellation policy configured",
        value: "Non Refundable",
      });
      return refundPlans;
    }

    const checkValidBeforeDate = (checkinDate: Date, rules: any[]): boolean => {
      let returnValue = false;
      if (rules && rules.length > 0) {
        const currentDate = new Date();
        rules.forEach((rule) => {
          const beforeDate = new Date(checkinDate);
          beforeDate.setDate(beforeDate.getDate() - rule.days);
          const daysDiff = Math.ceil(
            (beforeDate.getTime() - currentDate.getTime()) /
            (1000 * 60 * 60 * 24)
          );
          if (daysDiff > 1) {
            returnValue = true;
          }
        });
      }
      return returnValue;
    };

    const getBeforeDate = (checkinDate: Date, days: number): string | false => {
      const beforeDate = new Date(checkinDate);
      beforeDate.setDate(beforeDate.getDate() - days);
      const currentDate = new Date();
      const daysDiff = Math.ceil(
        (beforeDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (isNaN(daysDiff)) {
        return false;
      } else if (daysDiff > 1 || daysDiff >= -1) {
        return beforeDate.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      } else {
        return false;
      }
    };

    const rulesMap = new Map<string, any[]>();
    cancellationPlans.forEach((plan) => {
      if (plan.cancellationRule && plan.cancellationPlan) {
        const planId = plan.cancellationPlan.id;
        if (!rulesMap.has(planId)) {
          rulesMap.set(planId, []);
        }
        rulesMap.get(planId)!.push({
          days: plan.cancellationRule.days,
          percentage: parseFloat(plan.cancellationRule.percentage.toString()),
          lessThan: plan.cancellationRule.lessThan,
          planName: plan.cancellationPlan.name.toLowerCase(),
        });
      }
    });

    let applicableRules: any[] = [];

    for (const [planId, rules] of rulesMap.entries()) {
      const planName = rules[0]?.planName || "";

      if (bookingDays < 3) {
        if (planName.includes("standard") || planName.includes("short")) {
          applicableRules = rules;
          break;
        }
      } else {
        if (planName.includes("flexible") || planName.includes("long")) {
          applicableRules = rules;
          break;
        }
      }

      if (applicableRules.length === 0) {
        applicableRules = rules;
      }
    }

    const validRefunds = checkValidBeforeDate(checkinDate, applicableRules);

    if (validRefunds) {
      applicableRules.forEach((rule) => {
        const plDate = getBeforeDate(checkinDate, rule.days);
        if (plDate) {
          const refundPercentage = rule.percentage;
          const beforeAfter = rule.lessThan ? "lessthan" : "morethan";

          const heading =
            refundPercentage +
            "% refundable if you cancel the booking " +
            (beforeAfter === "lessthan" ? "on/after" : "before");

          const pdfheading = beforeAfter === "lessthan" ? "On/After" : "Before";

          const value =
            refundPercentage === 0
              ? "Non"
              : refundPercentage === 100
                ? "Fully"
                : refundPercentage + "%";

          refundPlans.push({
            refund: refundPercentage,
            pdfheading: pdfheading + " " + plDate,
            heading: heading + " " + plDate + " 11:59 PM IST",
            value: value + " Refundable",
          });
        }
      });
    } else {
      refundPlans.push({
        refund: 0,
        pdfheading: "On your selected dates",
        heading:
          "0% Refund if you cancel this booking as the booking date is very close to the date of staying.",
        value: "Non Refundable",
      });
    }

    return refundPlans.sort((a, b) => b.refund - a.refund);
  }

  /**
   * Check property availability for given dates
   */
  static async checkAvailability(
    propertyId: string,
    checkinDate: Date,
    checkoutDate: Date
  ): Promise<boolean> {
    const existingBookings = await db
      .select()
      .from(s.bookings)
      .where(
        and(
          eq(s.bookings.propertyId, propertyId),
          eq(s.bookings.isPaid, true), // Only check paid bookings
          or(
            and(
              sql`${s.bookings.checkinDate} <= ${checkinDate}`,
              sql`${s.bookings.checkoutDate} > ${checkinDate}`
            ),
            and(
              sql`${s.bookings.checkinDate} < ${checkoutDate}`,
              sql`${s.bookings.checkoutDate} >= ${checkoutDate}`
            ),
            and(
              sql`${s.bookings.checkinDate} >= ${checkinDate}`,
              sql`${s.bookings.checkoutDate} <= ${checkoutDate}`
            )
          )
        )
      );

    if (existingBookings.length > 0) {
      return false;
    }

    const checkinStr = BookingService.formatDate(checkinDate);
    const checkoutStr = BookingService.formatDate(checkoutDate);

    // Generate all dates in the booking range (excluding checkout date)
    const bookingDates: string[] = [];
    const currentDate = new Date(checkinDate);
    while (currentDate < checkoutDate) {
      bookingDates.push(BookingService.formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // If no dates in range, it's available
    if (bookingDates.length === 0) {
      return true;
    }

    // Check if any date in the booking range is blocked
    const blockedDates = await db
      .select()
      .from(s.blockedDates)
      .where(
        and(
          eq(s.blockedDates.propertyId, propertyId),
          inArray(s.blockedDates.blockedDate, bookingDates)
        )
      );

    return blockedDates.length === 0;
  }

  /**
   * Validate coupon code (now supports property-specific validation)
   */
  static async validateCoupon(
    couponCode: string,
    bookingAmount: number,
    propertyId?: string,
    userId?: string
  ): Promise<{ valid: boolean; discount: number; message?: string }> {
    const [c] = await db
      .select()
      .from(s.coupons)
      .where(eq(s.coupons.code, couponCode))
      .limit(1);

    if (!c) {
      return { valid: false, discount: 0, message: "Invalid coupon code" };
    }

    if (propertyId) {
      const allowed = await db
        .select()
        .from(s.propertyCoupons)
        .where(
          and(
            eq(s.propertyCoupons.couponId, c.id),
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.allowed, true)
          )
        )
        .limit(1);
      if (allowed.length === 0) {
        return {
          valid: false,
          discount: 0,
          message: "Coupon not valid for this property",
        };
      }
    }

    if (!c.isActive) {
      return { valid: false, discount: 0, message: "Coupon is not active" };
    }

    // Check expiry date
    // if (c.expiryDate && new Date(c.expiryDate) < new Date()) {
    //   return { valid: false, discount: 0, message: "Coupon has expired" };
    // }

    // Check minimum booking amount
    if (bookingAmount < c.minBookingAmount) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum booking amount ₹${c.minBookingAmount} required`,
      };
    }

    // Check usage limits
    if (c.maxUses && c.usedCount && c.maxUses > 0 && c.usedCount >= c.maxUses) {
      return {
        valid: false,
        discount: 0,
        message: "Coupon usage limit exceeded",
      };
    }

    let discount = 0;
    if (c.discountPercentage) {
      discount =
        (bookingAmount * parseFloat(c.discountPercentage.toString())) / 100;
    } else if (c.flatDiscount) {
      discount = c.flatDiscount;
    }

    if (c.maxDiscountAmount && discount > c.maxDiscountAmount) {
      discount = c.maxDiscountAmount;
    }

    return { valid: true, discount };
  }

  /**
   * Get booking by ID
   */
  static async getBookingById(id: string) {
    const result = await db
      .select({
        booking: s.bookings,
        property: s.properties,
        customer: s.customers,
      })
      .from(s.bookings)
      .innerJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .innerJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .where(eq(s.bookings.id, id))
      .limit(1);
    return result[0] || null;
  }

  /**
   * Calculate refund amount based on cancellation policy and current date
   */
  static async calculateRefundAmount(
    propertyId: string,
    checkinDate: Date,
    bookingDays: number,
    bookingAmount: number
  ): Promise<{ refundAmount: number; refundPercentage: number }> {
    const cancellationPlans = await db
      .select({
        cancellationPlan: s.cancellationPlans,
        cancellationRule: s.cancellationPercentages,
      })
      .from(s.propertyCancellationPlans)
      .leftJoin(
        s.cancellationPlans,
        eq(
          s.propertyCancellationPlans.cancellationPlanId,
          s.cancellationPlans.id
        )
      )
      .leftJoin(
        s.cancellationPercentages,
        eq(s.cancellationPlans.id, s.cancellationPercentages.cancellationPlanId)
      )
      .where(
        and(
          eq(s.propertyCancellationPlans.propertyId, propertyId),
          eq(s.cancellationPlans.isActive, true)
        )
      );

    if (cancellationPlans.length === 0) {
      return { refundAmount: 0, refundPercentage: 0 };
    }

    const rulesMap = new Map<string, any[]>();
    cancellationPlans.forEach((plan) => {
      if (plan.cancellationRule && plan.cancellationPlan) {
        const planId = plan.cancellationPlan.id;
        if (!rulesMap.has(planId)) {
          rulesMap.set(planId, []);
        }
        rulesMap.get(planId)!.push({
          days: plan.cancellationRule.days,
          percentage: parseFloat(plan.cancellationRule.percentage.toString()),
          lessThan: plan.cancellationRule.lessThan,
          planName: plan.cancellationPlan.name.toLowerCase(),
        });
      }
    });

    let applicableRules: any[] = [];

    for (const [planId, rules] of rulesMap.entries()) {
      const planName = rules[0]?.planName || "";

      if (bookingDays < 3) {
        if (planName.includes("standard") || planName.includes("short")) {
          applicableRules = rules;
          break;
        }
      } else {
        if (planName.includes("flexible") || planName.includes("long")) {
          applicableRules = rules;
          break;
        }
      }

      if (applicableRules.length === 0) {
        applicableRules = rules;
      }
    }

    if (applicableRules.length === 0) {
      return { refundAmount: 0, refundPercentage: 0 };
    }

    const today = new Date();
    const timeDifference = checkinDate.getTime() - today.getTime();
    const daysLeft = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

    let activeRefund = applicableRules.find((rule) => {
      if (rule.lessThan) {
        return daysLeft < rule.days;
      } else {
        return daysLeft > rule.days;
      }
    });

    if (!activeRefund) {
      return { refundAmount: 0, refundPercentage: 0 };
    }

    const refundPercentage = activeRefund.percentage;
    const refundAmount = (bookingAmount * refundPercentage) / 100;

    return { refundAmount, refundPercentage };
  }

  /**
   * Fetch Razorpay payment status
   */
  static async getPaymentStatus(transactionId: string): Promise<any> {
    const key = process.env.RAZORPAY_KEY_ID!;
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${key}:${secret}`).toString("base64");
    // console.log(auth, "AUTH HEADER");
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${transactionId}`,
      { headers: { Authorization: `Basic ${auth}`, 'X-App-Type': 'main' } }
    );
    // console.log(response, "RESPONSE");
    return response.json();
  }

  /*
  * Create booking for blocking Dates
  * booking created by Admin from admin panel
  */
  static async adminCreateBooking(
    input: {
      propertyId: string;
      customerId: string;
      bookingType: BookingType;
      bookingSource?: string;
      adultCount: number;
      childrenCount: number;
      infantCount: number;
      checkinDate: Date;
      checkoutDate: Date;
      bookingRemarks?: string;
      specialRequests?: string;
      rentalCharge: number;
      extraGuestCharge: number;
      ownerDiscount: number;
      multipleNightsDiscount: number;
      couponDiscount: number;
      totalDiscount: number;
      gstAmount: number;
      gstPercentage: number;
      otaCommission: number;
      paymentGatewayCharge: number;
      netOwnerRevenue: number;
      payments?: AdminPaymentInput[];
    },
    adminId: string
  ) {
    // const bookingId = v4();
    const totalPaid = (input.payments ?? []).reduce((sum, p) => sum + (p.amount || 0), 0);
    const isPaid = totalPaid > 0;
    const now = new Date().toISOString();


    const isAvailable = await this.checkAvailability(
      input.propertyId,
      // input.checkinDate,
      // input.checkoutDate
      input.checkinDate,
      input.checkoutDate
    );
    // console.log("checkindate", checkinDate)
    // console.log("checkoutdate", checkoutDate)


    if (!isAvailable) {
      throw new Error(
        "Selected dates are already booked or blocked. Please select new dates."
      );
    }

    let bookingId: string | undefined;

    await db.transaction(async (tx) => {
      const [insertedBooking] = await tx.insert(s.bookings).values({
        propertyId: input.propertyId,
        customerId: input.customerId,
        bookingType: input.bookingType as BookingType,
        bookingSource: input.bookingSource ?? null,
        adultCount: input.adultCount,
        childrenCount: input.childrenCount,
        infantCount: input.infantCount,
        checkinDate: BookingService.formatDate(input.checkinDate),
        checkoutDate: BookingService.formatDate(input.checkoutDate),
        bookingRemarks: input.bookingRemarks ?? null,
        specialRequests: input.specialRequests ?? null,
        rentalCharge: input.rentalCharge,
        extraGuestCharge: input.extraGuestCharge,
        ownerDiscount: input.ownerDiscount,
        multipleNightsDiscount: input.multipleNightsDiscount,
        couponDiscount: input.couponDiscount,
        totalDiscount: input.totalDiscount,
        gstAmount: input.gstAmount,
        gstPercentage: input.gstPercentage,
        otaCommission: input.otaCommission,
        paymentGatewayCharge: input.paymentGatewayCharge,
        netOwnerRevenue: input.netOwnerRevenue,
        isPaid,
        status: "pending",
        adminCreatedBy: adminId,
        adminUpdatedBy: adminId,
        createdAt: now,
        updatedAt: now,
      }).returning({ id: s.bookings.id });

      if (!insertedBooking) {
        throw new Error("Failed to create booking");
      }

      if (input.payments && input.payments.length > 0) {
        await tx.insert(s.payments).values(
          input.payments.map((p) => ({
            id: v4(),
            bookingId: insertedBooking.id,
            transactionType: p.transactionType,
            amount: p.amount,
            paymentDate: p.paymentDate,
            referencePersonId: p.referencePersonId,
            paymentType: p.paymentType,
            paymentMode: p.paymentMode,
            bankName: p.bankName,
            bankAccountNumber: p.bankAccountNumber,
            bankAccountHolderName: p.bankAccountHolderName,
            bankIfsc: p.bankIfsc,
            bankNickname: p.bankNickname,
            createdBy: null,
            updatedBy: null,
            adminCreatedBy: adminId,
            adminUpdatedBy: adminId,
            createdAt: now,
            updatedAt: now,
          }))
        );
      }
      bookingId = insertedBooking.id;
    });

    if (!bookingId) {
      throw new Error("Booking not created");
    }
    const record = await this.getBookingById(bookingId);
    if (!record) {
      throw new Error("Booking not found");
    }
    const { booking, property, customer } = record;
    const managers = await db
      .select({ manager: s.users })
      .from(s.managersOnProperties)
      .innerJoin(
        s.users,
        eq(s.managersOnProperties.managerId, s.users.id)
      )
      .where(eq(s.managersOnProperties.propertyId, property.id));

    const owners = await db
      .select({ owner: s.users })
      .from(s.ownersOnProperties)
      .innerJoin(
        s.users,
        eq(s.ownersOnProperties.ownerId, s.users.id)
      )
      .where(eq(s.ownersOnProperties.propertyId, property.id));

    const caretakers = await db
      .select({ caretaker: s.users })
      .from(s.caretakersOnProperties)
      .innerJoin(
        s.users,
        eq(s.caretakersOnProperties.caretakerId, s.users.id)
      )
      .where(eq(s.caretakersOnProperties.propertyId, property.id));

    let caretaker = caretakers[0]?.caretaker;
    let owner = owners[0]?.owner;
    let manager = managers[0]?.manager;

    const propertyLocation = await db
      .select({
        areaName: s.areas.area,
        cityName: s.cities.city,
      })
      .from(s.properties)
      .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
      .leftJoin(s.cities, eq(s.areas.cityId, s.cities.id))
      .where(eq(s.properties.id, property.id))
      .limit(1);

    // Usage:
    const location = propertyLocation[0];
    const areaName = location?.areaName || '';
    const cityName = location?.cityName || '';


    const pdfBuffer = await this.generateOrderPDF(booking, property, customer, caretaker || {} as User);

    // i'm placing tomobile as empty string because 
    // i want to send whatsapp notification to all the owners, caretakers, managers, 
    // im assigning inside for loop and then sending whatsapp notification
    const whatsappAlertData = this.getWhatsAppAlertData(booking, property, customer, "9999999999");

    for (const owner of owners) {
      if (whatsappAlertData?.phone) {
        whatsappAlertData.phone = this.formatMobileWithCountryCode("+91", owner.owner.mobileNumber || "");
      }
      await this.sendWhatsAppNotification(whatsappAlertData);
    }
    for (const caretaker of caretakers) {
      if (whatsappAlertData?.phone) {
        whatsappAlertData.phone = this.formatMobileWithCountryCode("+91", caretaker.caretaker.mobileNumber || "");
      }
      await this.sendWhatsAppNotification(whatsappAlertData);
    }
    for (const manager of managers) {
      if (whatsappAlertData?.phone) {
        whatsappAlertData.phone = this.formatMobileWithCountryCode("+91", manager.manager.mobileNumber || "");
      }
      await this.sendWhatsAppNotification(whatsappAlertData);
    }

    const whatsappCustomerConfirmationData = this.getWhatsAppCustomerConfirmationData(booking, property, customer, caretaker || {} as User, manager || {} as User, pdfBuffer.publicUrl, areaName, cityName);

    // send whatsapp notification to customer about booking confirmation
    await this.sendWhatsAppNotification(whatsappCustomerConfirmationData);

    const emailHtml = await this.generateOrderHTMLEmail(booking, property, customer, caretaker || {} as User, owner || {} as User);

    const emailDataToUser = {
      from: config.EMAIL_SERVICE_SENDER_EMAIL,  // sender address
      to: customer.email || '',   // list of receivers
      subject: "Booking Confirmation For Property " + input.propertyId,
      html: emailHtml || '<h1>Booking Confirmation</h1>',
      attachments: [
        {
          filename: bookingId + ".pdf",   // File name for the attachment
          content: pdfBuffer.pdfBuffer,     // The file content (buffer)
          encoding: 'base64',      // Encoding type
        },
      ]
    }

    await this.sendEmailNotification(emailDataToUser);
    return { bookingId, isPaid };
  }

  /**
 * Get booking with all related data (properties, customers, cancellations, users)
 */
  static async getBookingWithDetails(bookingId: string) {
    const result = await db
      .select(bookingFields)
      .from(s.bookings)
      .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
      .leftJoin(s.users, eq(s.cancellations.referencePersonId, s.users.id))
      .where(eq(s.bookings.id, bookingId));

    return result[0] || null;
  }

  /**
   * Get payments for a booking
   */
  static async getPaymentsByBookingId(bookingId: string) {
    const result = await db
      .select(_paymentFields)
      .from(s.payments)
      .where(eq(s.payments.bookingId, bookingId));

    return result;
  }

  static formatMobileWithCountryCode(countryCode: string, mobileNumber: string): string {
    // Input validation
    if (!countryCode || !mobileNumber) {
      throw new Error('Country code and mobile number are required');
    }

    // Remove all non-digit characters (spaces, dashes, parentheses, etc.)
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    const cleanCountryCode = countryCode;

    // Validate inputs
    if (cleanMobile.length === 0) {
      throw new Error('Invalid mobile number');
    }

    if (cleanCountryCode.length === 0) {
      throw new Error('Invalid country code');
    }

    // Check if mobile already starts with country code
    if (cleanMobile.startsWith(cleanCountryCode)) {
      return cleanMobile;
    }

    // For Indian numbers, handle special case of leading zero
    if (cleanCountryCode === '+91' && cleanMobile.startsWith('0')) {
      return cleanCountryCode + cleanMobile.substring(1);
    }

    // Add country code
    return cleanCountryCode + cleanMobile;
  }

  /**
   * Create a new booking
   */
  /**
   * Create a new booking with proper availability validation
   * This now includes the critical blocked dates check that was missing
   */
  static async createBooking(
    input: {
      propertyId: string;
      customerId: string;
      bookingType: string;
      bookingSource?: string;
      couponCode?: string;
      adultCount: number;
      childrenCount: number;
      infantCount: number;
      // checkinDate: Date ;
      // checkoutDate: Date ;
      checkinDate: Date | string;
      checkoutDate: Date | string;
      bookingRemarks?: string;
      specialRequests?: string;
    },
    userAuth: { uid: string },
    options?: { bypassAvailabilityCheck?: boolean }
  ) {
    console.log('🚀 STARTED FUNCTION 1 - createBooking');
    console.log('📋 createBooking input:', { 
      propertyId: input.propertyId, 
      customerId: input.customerId, 
      checkinDate: input.checkinDate, 
      checkoutDate: input.checkoutDate,
      adultCount: input.adultCount,
      childrenCount: input.childrenCount,
      infantCount: input.infantCount
    });
    // Convert date inputs to Date objects for consistent handling
    const checkinDate = typeof input.checkinDate === 'string'
      ? DateTime.fromSQL(input.checkinDate).toJSDate()
      : input.checkinDate;
    const checkoutDate = typeof input.checkoutDate === 'string'
      ? DateTime.fromSQL(input.checkoutDate).toJSDate()
      : input.checkoutDate;

    // Check availability first - unless bypassed for owner block bookings
    if (!options?.bypassAvailabilityCheck) {
      console.log('🔍 Checking availability for dates:', { checkinDate, checkoutDate });
      const isAvailable = await this.checkAvailability(
        input.propertyId,
        // input.checkinDate,
        // input.checkoutDate
        checkinDate,
        checkoutDate
      );
      console.log('✅ Availability check result:', isAvailable);

      if (!isAvailable) {
        console.log('❌ Dates not available, throwing error');
        throw new Error(
          "Selected dates are already booked or blocked. Please select new dates."
        );
      }
    } else {
      console.log('⚠️ Bypassing availability check');
    }

    console.log('💰 Calculating booking charges...');
    const calc = await this.calculateBookingCharges({
      propertyId: input.propertyId,
      checkinDate: checkinDate,
      checkoutDate: checkoutDate,
      adultCount: input.adultCount,
      childrenCount: input.childrenCount,
      infantCount: input.infantCount,
      couponCode: input.couponCode,
    });
    console.log('💰 Booking charges calculated:', { finalAmount: calc.finalAmount, rentalCharge: calc.rentalCharge });
    
    // Validate that property and customer exist before creating booking
    console.log('🔍 Validating property and customer existence...');
    const [property] = await db
      .select({ id: s.properties.id })
      .from(s.properties)
      .where(eq(s.properties.id, input.propertyId))
      .limit(1);
    
    if (!property) {
      console.log('❌ Property not found:', input.propertyId);
      throw new Error(`Property with ID ${input.propertyId} not found`);
    }
    
    const [customer] = await db
      .select({ id: s.customers.id })
      .from(s.customers)
      .where(eq(s.customers.id, input.customerId))
      .limit(1);
    
    if (!customer) {
      console.log('❌ Customer not found:', input.customerId);
      throw new Error(`Customer with ID ${input.customerId} not found`);
    }
    
    console.log('✅ Property and customer validation passed');
    
    let booking;
    try {
      const [createdBooking] = await db
        .insert(s.bookings)
        .values({
          propertyId: input.propertyId,
          customerId: input.customerId,
          bookingType: input.bookingType as any,
          bookingSource: input.bookingSource ?? "Online",
          adultCount: input.adultCount,
          childrenCount: input.childrenCount,
          infantCount: input.infantCount,
          checkinDate: BookingService.formatDate(input.checkinDate),
          checkoutDate: BookingService.formatDate(input.checkoutDate),
          bookingRemarks: input.bookingRemarks,
          specialRequests: input.specialRequests,
          rentalCharge: calc.rentalCharge,
          extraGuestCharge: calc.extraGuestCharge,
          ownerDiscount: calc.ownerDiscount,
          multipleNightsDiscount: calc.multipleNightsDiscount,
          couponDiscount: calc.couponDiscount,
          totalDiscount: calc.totalDiscount,
          gstAmount: calc.gstAmount,
          gstPercentage: calc.gstPercentage,
          otaCommission: calc.otaCommission,
          paymentGatewayCharge: calc.paymentGatewayCharge,
          netOwnerRevenue: calc.netOwnerRevenue,
          isPaid: false,
          createdBy: userAuth.uid,
          updatedBy: userAuth.uid,
        })
        .returning();
      
      if (!createdBooking) {
        console.log('❌ Failed to create booking - no booking returned from database');
        throw new Error('Failed to create booking in database');
      }
      
      booking = createdBooking;
      console.log('📝 Booking created in database:', { bookingId: booking.id, status: 'pending' });
    } catch (error) {
      console.log('❌ Error creating booking in database:', error);
      throw new Error(`Failed to create booking: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    if (input.couponCode) {
      console.log('🎫 Updating coupon usage count for:', input.couponCode);
      await db
        .update(s.coupons)
        .set({
          usedCount: sql`${s.coupons.usedCount} + 1`,
          updatedBy: userAuth.uid,
        })
        .where(eq(s.coupons.code, input.couponCode));
    }

    console.log('✅ ENDED FUNCTION 1 - createBooking');
    return { booking, calc };
  }

  static async getBookedDatesForProperty(propertyId: string): Promise<{
    bookedRanges: { checkinDate: string; checkoutDate: string; bookingId: string }[];
    blockedDates: string[];
  }> {
    const today = new Date().toISOString().split('T')[0] ?? '';
    // Query confirmed bookings for the property
    const bookings = await db
      .select({
        checkinDate: s.bookings.checkinDate,
        checkoutDate: s.bookings.checkoutDate,
        bookingId: s.bookings.id,
      })
      .from(s.bookings)
      .where(
        and(
          eq(s.bookings.propertyId, propertyId),
          not(eq(s.bookings.status, "cancelled")),
          gte(s.bookings.checkoutDate, today)
        )
      );

    // Get blocked dates from blockedDates table
    const blockedDates = await db
      .select({
        date: s.blockedDates.blockedDate,
      })
      .from(s.blockedDates)
      .where(
        and(
          eq(s.blockedDates.propertyId, propertyId),
          gte(s.blockedDates.blockedDate, today)
        )
      );

    return {
      bookedRanges: bookings,
      blockedDates: blockedDates.map(d => d.date),
    };
  }

  /*
  * Cancel booking of blocked Dates
  */
  static async cancelAdminBooking(
    bookingId: string,
    cancellationData: {
      refundAmount: number;
      refundStatus: "Pending" | "Completed";
      cancellationType: "Online" | "Offline";
      referencePersonId?: string | null;
    },
    adminId: string
  ) {
    // Try to update existing cancellation first
    const updateResult = await db.updateAsAdmin(
      adminId,
      s.cancellations,
      cancellationData,
      eq(s.cancellations.bookingId, bookingId)
    );

    // If no existing cancellation, create new one
    if (updateResult.length === 0) {
      await db.insertAsAdmin(adminId, s.cancellations, {
        bookingId,
        refundAmount: cancellationData.refundAmount,
        refundStatus: cancellationData.refundStatus,
        cancellationType: cancellationData.cancellationType,
        // referencePersonId: cancellationData.referencePersonId,
      });
      return { success: "Booking Cancelled", isNew: true };
    }

    return { success: "Cancellation data updated", isNew: false };
  }

  /**
   * Admin-cancel booking with refund
   */
  static async adminCancelBooking(
    bookingId: string,
    adminUser: { id: string; email?: string }
  ) {
    const booking = await this.getBookingById(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    const { refundAmount } = await this.calculateRefundAmount(
      booking.property.id,
      new Date(booking.booking.checkinDate),
      Math.ceil(
        (new Date(booking.booking.checkoutDate).getTime() -
          new Date(booking.booking.checkinDate).getTime()) /
        (1000 * 60 * 60 * 24)
      ),
      booking.booking.rentalCharge +
      booking.booking.extraGuestCharge -
      booking.booking.totalDiscount
    );

    const cancellation = await this.initiateRefund(
      bookingId,
      refundAmount,
      "Offline",
      adminUser
    );

    const payments = await db
      .select()
      .from(s.payments)
      .where(eq(s.payments.bookingId, bookingId))
      .limit(1);

    if (payments.length > 0 && refundAmount > 0) {
      try {
        await this.createRefund(payments[0]!.id, refundAmount);
      } catch (error) {
        console.error("Refund creation failed:", error);
      }
    }

    return { cancellation, refundAmount };
  }

  /**
   * User-cancel booking with refund (matches old controller's cancelBooking route)
   */
  static async userCancelBooking(bookingId: string, userId: string) {
    const booking = await this.getBookingById(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.customer.id !== userId) {
      throw new Error("Unauthorized: Booking does not belong to user");
    }

    if (booking.booking.status !== "created" || !booking.booking.isPaid) {
      throw new Error("Booking cannot be cancelled - invalid status");
    }

    const bookingDays = Math.ceil(
      (new Date(booking.booking.checkoutDate).getTime() -
        new Date(booking.booking.checkinDate).getTime()) /
      (1000 * 60 * 60 * 24)
    );

    const bookingAmount =
      booking.booking.rentalCharge +
      booking.booking.extraGuestCharge -
      booking.booking.totalDiscount;
    const { refundAmount } = await this.calculateRefundAmount(
      booking.property.id,
      new Date(booking.booking.checkinDate),
      bookingDays,
      bookingAmount
    );

    let paymentDetails = null;
    try {
      const payments = await db
        .select()
        .from(s.payments)
        .where(eq(s.payments.bookingId, bookingId))
        .limit(1);

      if (payments.length > 0) {
        paymentDetails = payments[0];
      }
    } catch (error) {
      console.error("Error fetching payment details:", error);
    }

    const cancellation = await this.initiateRefund(
      bookingId,
      refundAmount,
      "Online",
      { id: userId }
    );

    if (refundAmount > 0) {
      await db.insert(s.payments).values({
        bookingId,
        transactionType: "Debit",
        amount: refundAmount,
        paymentDate: sql`CURRENT_TIMESTAMP`,
        referencePersonId: userId,
        paymentType: "Rent",
        paymentMode: "Cash",
      });
    }

    // TODO: Send notifications (email and WhatsApp) to user and property stakeholders
    // This would match the notification logic from the old controller

    return {
      success: true,
      cancellation,
      refundAmount,
      cancellationId: `INSF-REF-${Date.now()}`,
      message: `Booking cancelled successfully. Refund amount: ₹${refundAmount}`,
    };
  }

  /**
   * Calculate property pricing with all discounts and extras (legacy method)
   */
  static calculatePropertyPrice(payload: any): any {
    const {
      propertyItem,
      startdate,
      enddate,
      adult = 0,
      children = 0,
      infant = 0,
      couponItem,
    } = payload;

    const datediff = (first: Date, second: Date) => {
      return Math.round(
        (second.getTime() - first.getTime()) / (1000 * 60 * 60 * 24)
      );
    };

    const getAllDates = (start: string, end: string) => {
      const daysList = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const datesArray = [];
      for (
        const dt = new Date(start);
        dt < new Date(end);
        dt.setDate(dt.getDate() + 1)
      ) {
        const dateStr = new Date(dt);
        datesArray.push({
          day: daysList[dateStr.getDay()],
          date: this.formatDate(dateStr),
        });
      }
      return datesArray;
    };

    let daysPrice: any[] = [];
    let bookingDays = 0;
    const PriceBreakDown: any = {};

    const adultCount = Number(adult);
    const childrenCount = Number(children);
    const allGuestCount = Number(adult) + Number(children) + Number(infant);
    const guestCount = Number(adult) + Number(children);

    if (startdate && propertyItem.price_detail?.weekPrice) {
      bookingDays = datediff(new Date(startdate), new Date(enddate));
      const daysList = getAllDates(startdate, enddate);
      const dayPriceDetail = propertyItem.price_detail.weekPrice;
      const specialDates = propertyItem.price_detail.datePrice || [];

      daysList.forEach((itemName) => {
        let itemPrice = 0;
        let extraGuest = 0;
        let extraGuestPrice = 0;
        let extraGuestAdults = 0;
        let extraGuestPriceAdults = 0;
        let extraGuestChild = 0;
        let extraGuestPriceChild = 0;
        let ownerDiscount = 0;

        dayPriceDetail.forEach((dayDetail: any) => {
          if (dayDetail.day === itemName.day) {
            itemPrice = dayDetail.price;
            ownerDiscount = Number(dayDetail.owner_discount) || 0;
            const dayBaseGuestCount = Number(dayDetail.base_guest_count);

            if (guestCount > dayBaseGuestCount) {
              const extraGuestTotal = guestCount - dayBaseGuestCount;
              extraGuestAdults = Math.min(
                extraGuestTotal,
                adultCount - dayBaseGuestCount
              );
              extraGuestChild = extraGuestTotal - extraGuestAdults;
              extraGuestPriceAdults =
                Number(dayDetail.adult_extra_guest_charge) || 0;
              extraGuestPriceChild =
                Number(dayDetail.child_extra_guest_charge) || 0;
            }
          }

          if (specialDates.length > 0) {
            const specialDate = specialDates.find(
              (item: any) => item.date === itemName.date
            );
            if (specialDate?.price) {
              itemPrice = specialDate.price;
              ownerDiscount = Number(specialDate.owner_discount) || 0;
            }
          }
        });

        daysPrice.push({
          day: itemName.day,
          price: itemPrice,
          extraGuest,
          extraGuestPrice,
          extraGuestAdults,
          extraGuestPriceAdults,
          extraGuestChild,
          extraGuestPriceChild,
          ownerDiscount,
          instafarmsDiscount:
            propertyItem.price_detail.instafarms_discount_percentage || 0,
        });
      });
    }

    let totalPriceOriginal = 0;
    let totalExtraPrice = 0;
    let totalDaysPrice = 0;
    let totalDiscount = 0;

    daysPrice.forEach((dayPrice) => {
      totalDaysPrice += Number(dayPrice.price) || 0;
      const extraPrice =
        (Number(dayPrice.extraGuestAdults) || 0) *
        (Number(dayPrice.extraGuestPriceAdults) || 0) +
        (Number(dayPrice.extraGuestChild) || 0) *
        (Number(dayPrice.extraGuestPriceChild) || 0);

      const basePrice = (Number(dayPrice.price) || 0) + extraPrice;
      const baseDiscount =
        (parseFloat(dayPrice.ownerDiscount) || 0) +
        (parseFloat(propertyItem.price_detail.instafarms_discount_percentage) ||
          0);
      const dayDiscount = basePrice - basePrice * (1 - baseDiscount / 100);

      totalDiscount += Number(dayDiscount);
      totalExtraPrice += Number(extraPrice);
      totalPriceOriginal += basePrice;
    });

    PriceBreakDown.totalDaysPrice = totalDaysPrice;
    PriceBreakDown.totalExtraPrice = totalExtraPrice;
    PriceBreakDown.totalPriceOrigional = totalPriceOriginal;
    PriceBreakDown.totalDiscount = totalDiscount;

    let couponDiscount = 0;
    if (couponItem?.value) {
      const couponValue = parseFloat(couponItem.value);
      if (couponItem.coupon_type === "Fixed") {
        couponDiscount = couponValue;
      } else {
        couponDiscount = (totalPriceOriginal / 100) * couponValue;
      }
    }
    PriceBreakDown.couponDiscount = couponDiscount;

    let nightsDiscounts = 0;
    const discounts = propertyItem.plans?.discount_plan?.discounts || [];
    discounts.forEach((item: any) => {
      if (bookingDays >= item.nights) {
        nightsDiscounts = item.discount;
      }
    });

    const nightsDiscountsFee = (totalPriceOriginal / 100) * nightsDiscounts;
    PriceBreakDown.nightsDiscountsFee = nightsDiscountsFee;
    PriceBreakDown.nightsDiscountsFeePer = nightsDiscounts;

    const allDiscount =
      Number(totalDiscount) +
      Number(couponDiscount) +
      Number(nightsDiscountsFee);
    const bookingAmount = totalPriceOriginal - allDiscount;

    const oneDayPrice = propertyItem.price_detail.weekPrice[0]?.price || 0;
    const oneDayDiscount =
      (Number(propertyItem.price_detail.weekPrice[0]?.owner_discount) || 0) +
      (Number(propertyItem.price_detail.instafarms_discount_percentage) || 0);
    const oneDayPriceAfterDiscount = oneDayPrice * (1 - oneDayDiscount / 100);

    return {
      allGuestCount,
      bookingAmount,
      bookingDays,
      PriceBreakDown,
      oneDayPrice,
      oneDayPriceAfterDiscount,
      daysPrice,
    };
  }

  /**
   * Validate booking dates against existing bookings and blocked dates
   */
  static validateBookingDates(
    oldBookings: string[],
    fromdate: string,
    todate: string
  ): boolean {
    let returnStatus = false;
    let oldBookingsDates = oldBookings ? oldBookings : [];
    let newExcludeDates: string[] = [];
    let FullBlockedDates: string[] = [];
    let HalfBlockedDates: string[] = [];
    let newcheckInExcludeData: string[] = [];
    let bookingRange: string[] = [];
    let blockedDates: string[] = [];

    if (oldBookingsDates && oldBookingsDates.length > 0) {
      FullBlockedDates = this.getFullBlockedDates(oldBookingsDates);
      HalfBlockedDates = this.getHalfBlockedDates(oldBookingsDates);

      newExcludeDates = FullBlockedDates.map((date) => this.formatDate(date));
      newcheckInExcludeData = HalfBlockedDates.map((date) =>
        this.formatDate(date)
      );

      bookingRange = this.generateDateRange(
        new Date(fromdate),
        new Date(todate)
      );
      let newRangeTest =
        bookingRange.length > 0 ? bookingRange.slice(0, -1) : [];
      blockedDates = [...newExcludeDates, ...newcheckInExcludeData];
      returnStatus = newRangeTest.some((date) => blockedDates.includes(date));
    }
    return returnStatus;
  }

  /**
   * Get full blocked dates
   */
  static getFullBlockedDates(dates: string[]): string[] {
    const dateSet = new Set(dates);
    return dates.filter((dateStr) => {
      const date = new Date(dateStr);
      date.setUTCDate(date.getUTCDate() - 1);
      return dateSet.has(date.toISOString());
    });
  }

  /**
   * Get half blocked dates
   */
  static getHalfBlockedDates(dates: string[]): string[] {
    const dateSet = new Set(dates);
    return dates.filter((dateStr) => {
      const date = new Date(dateStr);
      date.setUTCDate(date.getUTCDate() - 1);
      return !dateSet.has(date.toISOString());
    });
  }

  /**
   * Generate date range
   */
  static generateDateRange(startDate: Date, endDate: Date): string[] {
    const dates: string[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      dates.push(this.formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  }


  /**
  * Confirm booking after payment
  */
  static async confirmBooking(
    bookingId: string,
    tx: { amount: number; id: string },
    userId: string
  ) {
    console.log('🚀 STARTED FUNCTION 4 - confirmBooking');
    console.log('💳 confirmBooking input:', { bookingId, txAmount: tx.amount, txId: tx.id, userId });
    
    // First, check if the booking exists
    console.log('🔍 Checking if booking exists...');
    const existingBooking = await db
      .select({ id: s.bookings.id, status: s.bookings.status })
      .from(s.bookings)
      .where(eq(s.bookings.id, bookingId))
      .limit(1);
    
    if (!existingBooking || existingBooking.length === 0) {
      console.log('❌ Booking not found in database:', bookingId);
      throw new Error(`Booking with ID ${bookingId} not found. The booking may have failed to create or was deleted.`);
    }
    
    const booking = existingBooking[0]!;
    console.log('✅ Booking found:', { bookingId: booking.id, status: booking.status });
    
    console.log('💰 Creating payment record...');
    const payment = await db.insert(s.payments).values({
      bookingId,
      transactionType: "Credit",
      amount: tx.amount / 100,
      paymentDate: sql`CURRENT_TIMESTAMP`,
      referencePersonId: userId,
      paymentType: "Rent",
      paymentMode: "Online",
      createdBy: userId,
      updatedBy: userId,
    });
    console.log('✅ Payment record created:', payment);
    console.log('🔄 Updating booking status to "created" and isPaid: true...');
    await db
      .update(s.bookings)
      .set({ isPaid: true, status: "created", updatedBy: userId })
      .where(eq(s.bookings.id, bookingId));
    console.log('✅ Booking status updated successfully');

    console.log('📋 Fetching booking details for notifications...');
    const record = await this.getBookingById(bookingId);
    console.log('📋 Booking record fetched:', record ? 'Success' : 'Failed');

    if (record) {
      const { booking, property, customer } = record;
      console.log('🏠 Property details:', { propertyId: property.id, propertyName: property.propertyName });
      console.log('👤 Customer details:', { customerId: customer.id, customerName: customer.firstName });
      
      console.log('👥 Fetching managers for property...');
      const managers = await db
        .select({ manager: s.users })
        .from(s.managersOnProperties)
        .innerJoin(
          s.users,
          eq(s.managersOnProperties.managerId, s.users.id)
        )
        .where(eq(s.managersOnProperties.propertyId, property.id));
      console.log('👥 Managers found:', managers.length);

      console.log('👑 Fetching owners for property...');
      const owners = await db
        .select({ owner: s.users })
        .from(s.ownersOnProperties)
        .innerJoin(
          s.users,
          eq(s.ownersOnProperties.ownerId, s.users.id)
        )
        .where(eq(s.ownersOnProperties.propertyId, property.id));
      console.log('👑 Owners found:', owners.length);

      console.log('🔧 Fetching caretakers for property...');
      const caretakers = await db
        .select({ caretaker: s.users })
        .from(s.caretakersOnProperties)
        .innerJoin(
          s.users,
          eq(s.caretakersOnProperties.caretakerId, s.users.id)
        )
        .where(eq(s.caretakersOnProperties.propertyId, property.id));
      console.log('🔧 Caretakers found:', caretakers.length);

      try {
        console.log('📍 Fetching property location data...');
        // Get property location data
        const propertyLocation = await db
          .select({
            areaName: s.areas.area,
            cityName: s.cities.city,
          })
          .from(s.properties)
          .leftJoin(s.areas, eq(s.properties.areaId, s.areas.id))
          .leftJoin(s.cities, eq(s.areas.cityId, s.cities.id))
          .where(eq(s.properties.id, property.id))
          .limit(1);

        const location = propertyLocation[0];
        const areaName = location?.areaName || '';
        const cityName = location?.cityName || '';
        console.log('📍 Location data:', { areaName, cityName });

        const caretaker = Array.isArray(caretakers) && caretakers.length > 0 && caretakers[0]?.caretaker;
        const owner = owners[0]?.owner;
        const manager = managers[0]?.manager;
        
        console.log('👥 Stakeholders prepared:', {
          hasCaretaker: !!caretaker,
          hasOwner: !!owner,
          hasManager: !!manager,
          caretakerName: caretaker,
          ownerName: owner?.firstName,
          managerName: manager?.firstName
        });

        console.log('📧 CALLING sendBookingConfirmation function...');
        // Use the new consolidated notification function
        const notificationResult = await this.sendBookingConfirmation(
          booking,
          property,
          customer,
          caretaker || {} as User,
          owner || {} as User,
          manager || {} as User,
          areaName,
          cityName
        );
        console.log('📧 sendBookingConfirmation result:', notificationResult);

        if (!notificationResult.success) {
          console.error('❌ Failed to send booking confirmation notifications:', notificationResult.error);
        } else {
          console.log('✅ Booking confirmation notifications sent successfully!');
        }
      } catch (e) {
        console.error('❌ Notification error:', e);
      }
    } else {
      console.log('❌ No booking record found, skipping notifications');
    }

    console.log('✅ ENDED FUNCTION 4 - confirmBooking');
    return { bookingId, paymentId: tx.id };
  }

  /**
  * Checks if the user is the owner of the property linked to the given booking
  */
  static async isOwner(id: string, userId: string): Promise<boolean> {
    const res = await db
      .select({ userId: s.ownersOnProperties.ownerId })
      .from(s.bookings)
      .leftJoin(
        s.ownersOnProperties,
        eq(s.ownersOnProperties.propertyId, s.bookings.propertyId)
      )
      .where(
        and(eq(s.bookings.id, id), eq(s.ownersOnProperties.ownerId, userId))
      );

    if (res.length > 0) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * Checks if the user is the manager of the property linked to the given booking
   */
  static async isManager(id: string, userId: string): Promise<boolean> {
    const res = await db
      .select({ userId: s.managersOnProperties.managerId })
      .from(s.bookings)
      .leftJoin(
        s.managersOnProperties,
        eq(s.managersOnProperties.propertyId, s.bookings.propertyId)
      )
      .where(
        and(
          eq(s.bookings.id, id),
          eq(s.managersOnProperties.managerId, userId)
        )
      );

    if (res.length > 0) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * Checks if the user is the caretaker of the property linked to the given booking
   */
  static async isCaretaker(id: string, userId: string): Promise<boolean> {
    const res = await db
      .select({ userId: s.caretakersOnProperties.caretakerId })
      .from(s.bookings)
      .leftJoin(
        s.caretakersOnProperties,
        eq(s.caretakersOnProperties.propertyId, s.bookings.propertyId)
      )
      .where(
        and(
          eq(s.bookings.id, id),
          eq(s.caretakersOnProperties.caretakerId, userId)
        )
      );

    if (res.length > 0) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * Returns true if the user has either owner or manager access to the booking
   */
  static async hasAccess(id: string, userId: string): Promise<boolean> {
    const isowner = await this.isOwner(id, userId);
    if (isowner) {
      return true;
    }
    const ismanager = await this.isManager(id, userId);
    if (ismanager) {
      return true;
    }
    return false;
  }

  /**
  * Fetches all bookings for a user based on their role (Owner, Manager, or Caretaker)
  */
  static async getBookingsByRole(role: UserRole | null = null, userId: string) {
    let query = db
      .select(bookingFields)
      .from(s.bookings)
      .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
      .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .leftJoin(s.users, and(eq(s.bookings.createdBy, s.users.id)));

    let res: BookingData[] = [];
    if (role === "Owner" || role === null) {
      res.push(
        ...(await query
          .leftJoin(
            s.ownersOnProperties,
            and(eq(s.bookings.propertyId, s.ownersOnProperties.propertyId))
          )
          .where(and(eq(s.ownersOnProperties.ownerId, userId))))
      );
    }
    if (role === "Manager" || role === null) {
      res.push(
        ...(await query
          .leftJoin(
            s.managersOnProperties,
            and(eq(s.bookings.propertyId, s.managersOnProperties.propertyId))
          )
          .where(and(eq(s.managersOnProperties.managerId, userId))))
      );
    }
    if (role === "Caretaker" || role === null) {
      res.push(
        ...(await query
          .leftJoin(
            s.caretakersOnProperties,
            and(eq(s.bookings.propertyId, s.caretakersOnProperties.propertyId))
          )
          .where(and(eq(s.caretakersOnProperties.caretakerId, userId))))
      );
    }
    return res;
  }

  /**
  * Fetches bookings within a given date range for a user based on their role and optional property filter
  */
  static async getBookingWithinDates(
    _startDate: string | null,
    _endDate: string | null,
    role: UserRole | null = null,
    propertyId: string | null = null,
    userId: string
  ): Promise<BookingData[]> {
    let filters = [];
    if (propertyId) {
      filters.push(eq(s.properties.id, propertyId));
    }
    if (_startDate) {
      filters.push(gte(s.bookings.checkoutDate, _startDate));
    }
    if (_endDate) {
      filters.push(lte(s.bookings.checkinDate, _endDate));
    }

    let res: BookingData[] = [];
    if (role === "Owner" || role === null) {
      res.push(
        ...(await db
          .select(bookingFields)
          .from(s.bookings)
          .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
          .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
          .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
          .leftJoin(
            s.ownersOnProperties,
            eq(s.bookings.propertyId, s.ownersOnProperties.propertyId)
          )
          .leftJoin(s.users, eq(s.ownersOnProperties.ownerId, s.users.id))
          .where(and(...filters, eq(s.ownersOnProperties.ownerId, userId))))
      );
    }
    if (role === "Manager" || role === null) {
      res.push(
        ...(await db
          .select(bookingFields)
          .from(s.bookings)
          .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
          .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
          .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
          .leftJoin(
            s.managersOnProperties,
            and(eq(s.bookings.propertyId, s.managersOnProperties.propertyId))
          )
          .leftJoin(s.users, eq(s.managersOnProperties.managerId, s.users.id))
          .where(
            and(...filters, eq(s.managersOnProperties.managerId, userId))
          ))
      );
    }
    if (role === "Caretaker" || null) {
      res.push(
        ...(await db
          .select(bookingFields)
          .from(s.bookings)
          .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
          .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
          .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
          .leftJoin(
            s.caretakersOnProperties,
            and(eq(s.bookings.propertyId, s.caretakersOnProperties.caretakerId))
          )
          .leftJoin(s.users, eq(s.caretakersOnProperties.caretakerId, s.users.id))
          .where(
            and(...filters, eq(s.caretakersOnProperties.caretakerId, userId))
          ))
      );
    }

    return res;
  }

  /**
  * Retrieves a single booking if the user is an associated owner, manager, or caretaker
  */
  static async getOneBooking(bookingId: string, userId: string): Promise<BookingData> {
    // const isOwner = await this.isOwner(bookingId);
    const isOwner = await this.isOwner(bookingId, userId);
    if (isOwner) {
      const res = await db
        .select(bookingFields)
        .from(s.bookings)
        .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
        .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
        .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
        .leftJoin(
          s.ownersOnProperties,
          eq(s.ownersOnProperties.propertyId, s.bookings.propertyId)
        )
        .leftJoin(s.users, eq(s.ownersOnProperties.ownerId, s.users.id))
        .where(and(eq(s.bookings.id, bookingId), eq(s.users.id, userId)));
      if (res.length === 0) {
        throw new Error("Server Error.");
      }
      return res[0]!;
    }

    // const isManager = await this.isManager(bookingId);
    const isManager = await this.isManager(bookingId, userId);
    if (isManager) {
      const res = await db
        .select(bookingFields)
        .from(s.bookings)
        .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
        .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
        .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
        .leftJoin(
          s.managersOnProperties,
          eq(s.managersOnProperties.propertyId, s.bookings.propertyId)
        )
        .leftJoin(s.users, eq(s.managersOnProperties.managerId, s.users.id))
        .where(and(eq(s.bookings.id, bookingId), eq(s.users.id, userId)));

      if (res.length === 0) {
        throw new Error("Server Error.");
      }
      return res[0]!;
    }

    // const isCaretaker = await this.isCaretaker(bookingId);
    const isCaretaker = await this.isCaretaker(bookingId, userId);
    if (isCaretaker) {
      const res = await db
        .select(bookingFields)
        .from(s.bookings)
        .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
        .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
        .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
        .leftJoin(
          s.caretakersOnProperties,
          eq(s.caretakersOnProperties.propertyId, s.bookings.propertyId)
        )
        .leftJoin(s.users, eq(s.caretakersOnProperties.caretakerId, s.users.id))
        .where(and(eq(s.bookings.id, bookingId), eq(s.users.id, userId)));

      if (res.length === 0) {
        throw new Error("Server Error.");
      }
      return res[0]!;
    }

    throw new Error("You do not have access to this property.");
  }

  static async getAdminBookingsList(params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) {
    const { limit, offset, searchKey, searchValue } = params;

    // Get current date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0] ?? ' ';

    const baseQuery = db
      .select(bookingFields)
      .from(s.bookings)
      .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
      .leftJoin(s.users, eq(s.bookings.createdBy, s.users.id));

    // Base condition: only future/ongoing bookings and not cancelled
    let finalQuery = baseQuery.where(
      and(
        gte(s.bookings.checkoutDate, today),
        isNull(s.cancellations.bookingId)
      )
    );

    // Apply search filters
    if (searchKey && searchValue) {
      const baseCondition = and(
        gte(s.bookings.checkoutDate, today),
        isNull(s.cancellations.bookingId)
      );

      if (searchKey === "Property Code") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.properties.propertyCode})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Property Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.properties.propertyName})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Status") {
        if (searchValue === "Upcoming") {
          finalQuery = baseQuery.where(baseCondition);
        }
      } else if (searchKey === "Booking Creator Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(
              sql`LOWER(COALESCE(${s.users.firstName}, '') || ' ' || COALESCE(${s.users.lastName}, ''))`,
              `${searchValue.toLowerCase()}%`
            )
          )
        );
      }
    }

    const data = await finalQuery
      .limit(limit)
      .offset(offset)
      .orderBy(desc(s.bookings.createdAt));

    return data;
  }

  static async getAdminArchivedBookingsList(params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) {
    const { limit, offset, searchKey, searchValue } = params;

    // Get current date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0] ?? '';

    const baseQuery = db
      .select(bookingFields)
      .from(s.bookings)
      .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
      .leftJoin(s.users, eq(s.bookings.createdBy, s.users.id));

    // Base condition: only past bookings (checkout date before today)
    let finalQuery = baseQuery.where(lt(s.bookings.checkoutDate, today));

    // Apply search filters
    if (searchKey && searchValue) {
      const baseCondition = lt(s.bookings.checkoutDate, today);

      if (searchKey === "Property Code") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.properties.propertyCode})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Property Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(
              sql`LOWER(${s.properties.propertyName})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Booking Creator Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(
              sql`LOWER(COALESCE(${s.users.firstName}, '') || ' ' || COALESCE(${s.users.lastName}, ''))`,
              `${searchValue.toLowerCase()}%`
            )
          )
        );
      }
    }

    const data = await finalQuery
      .limit(limit)
      .offset(offset)
      .orderBy(desc(s.bookings.createdAt));

    return data;
  }

  static async getAdminCancelledBookingsList(params: {
    limit: number;
    offset: number;
    searchKey?: string;
    searchValue?: string;
  }) {
    const { limit, offset, searchKey, searchValue } = params;

    const baseQuery = db
      .select({
        ...bookingFields,
        refundStatus: s.cancellations.refundStatus,
        refundAmount: s.cancellations.refundAmount,
        cancellationType: s.cancellations.cancellationType,
      })
      .from(s.bookings)
      .leftJoin(s.properties, eq(s.bookings.propertyId, s.properties.id))
      .leftJoin(s.customers, eq(s.bookings.customerId, s.customers.id))
      .leftJoin(s.cancellations, eq(s.bookings.id, s.cancellations.bookingId))
      .leftJoin(s.users, eq(s.bookings.createdBy, s.users.id));

    // Base condition: only cancelled bookings (has cancellation record)
    let finalQuery = baseQuery.where(isNotNull(s.cancellations.bookingId));

    // Apply search filters
    if (searchKey && searchValue) {
      const baseCondition = isNotNull(s.cancellations.bookingId);

      if (searchKey === "Property Code") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.properties.propertyCode})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Property Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.properties.propertyName})`, `${searchValue.toLowerCase()}%`)
          )
        );
      } else if (searchKey === "Booking Creator Name") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(
              sql`LOWER(COALESCE(${s.users.firstName}, '') || ' ' || COALESCE(${s.users.lastName}, ''))`,
              `${searchValue.toLowerCase()}%`
            )
          )
        );
      } else if (searchKey === "Refund Status") {
        finalQuery = baseQuery.where(
          and(
            baseCondition,
            like(sql`LOWER(${s.cancellations.refundStatus})`, `${searchValue.toLowerCase()}%`)
          )
        );
      }
    }

    const data = await finalQuery
      .limit(limit)
      .offset(offset)
      .orderBy(desc(s.bookings.createdAt));

    return data;
  }

  /*
  * Update booking of blocked Dates
  */
  static async adminUpdateBooking(
    bookingId: string,
    bookingData: {
      propertyId: string;
      customerId: string;
      bookingType: "Online" | "Offline";
      bookingSource?: string | null;
      adultCount: number;
      childrenCount: number;
      infantCount: number;
      checkinDate: string;
      checkoutDate: string;
      bookingRemarks?: string | null;
      specialRequests?: string | null;
      rentalCharge: number;
      extraGuestCharge: number;
      ownerDiscount: number;
      multipleNightsDiscount: number;
      couponDiscount: number;
      totalDiscount: number;
      gstAmount: number;
      gstPercentage: number;
      otaCommission: number;
      paymentGatewayCharge: number;
      netOwnerRevenue: number;
    },
    payments: AdminPaymentInput[],
    adminId: string
  ) {
    const now = new Date().toISOString();
    const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const isPaid = totalPaid > 0;

    await db.transaction(async (tx) => {
      // // 1. Update booking table
      // await tx.update(s.bookings)
      //   .set({
      //     ...bookingData,
      //     isPaid: isPaid,
      //     adminUpdatedBy: adminId,
      //     updatedAt: now,
      //   })
      //   .where(eq(s.bookings.id, bookingId));

      // 2. Delete existing payments (but keep cancellation history)
      await tx.delete(s.payments)
        .where(eq(s.payments.bookingId, bookingId));

      // 3. Insert new payments if any
      if (payments.length > 0) {
        await tx.insert(s.payments).values(
          payments.map((p) => ({
            bookingId,
            transactionType: p.transactionType as any,
            amount: p.amount,
            paymentDate: p.paymentDate,
            referencePersonId: p.referencePersonId ?? null,
            paymentType: p.paymentType as any,
            paymentMode: p.paymentMode as any,
            bankName: p.bankName ?? null,
            bankAccountNumber: p.bankAccountNumber ?? null,
            bankAccountHolderName: p.bankAccountHolderName ?? null,
            bankIfsc: p.bankIfsc ?? null,
            bankNickname: p.bankNickname ?? null,
            adminCreatedBy: adminId,
            adminUpdatedBy: adminId,
            createdAt: now,
            updatedAt: now,
          }))
        );
      }
    });

    return { success: "Booking updated successfully" };
  }

  /**
  * Updates a booking's details if the user has access to the associated property
  */
  static async editBooking(
    bookingId: string,
    booking: Partial<_BookingData>,
    userId: string
  ): Promise<BookingData> {
    // await this.validateBookingData(booking);
    const hasAccess = PropertyService.hasPropertyAccess(
      bookingId,
      userId
    );
    if (!hasAccess) {
      throw new Error("You do not have access to this property.");
    }
    const res = await db
      .update(s.bookings)
      .set({
        ...booking,
      })
      .where(eq(s.bookings.id, bookingId))
      .returning({ id: s.bookings.id });

    if (res.length === 0) {
      throw new Error("Unable to find booking.");
    }
    return await this.getOneBooking(res[0]!.id, userId);
  }

  /**
  * Validates booking data before creating or updating a booking
  */
  static async validateBookingData(data: _BookingData, userId: string) {
    // Data validation
    const checkinDt = DateTime.fromSQL(data.checkinDate);
    const checkoutDt = DateTime.fromSQL(data.checkoutDate);
    if (!checkinDt.isValid || !checkoutDt.isValid) {
      throw new Error("Invalid checkin and checkout dates.");
    }
    if (checkoutDt.diff(checkinDt, "days").days < 1) {
      throw new Error("Checkout should be later than checkin.");
    }
    if (data.adultCount < 1 || data.infantCount < 0 || data.childrenCount < 0) {
      throw new Error("Invalid guest count.");
    }
    if (!data.bookingSource) {
      throw new Error("Enter booking source.");
    }

    // Verify property Exists
    const hasAccess = await PropertyService.hasPropertyAccess(data.propertyId, userId);
    if (!hasAccess) {
      throw new Error("You do not have access to this property.");
    }
  }

  // --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  // --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // PAYMENT FUNCTIONS


  /*
  * Update refund status of blocked Dates
  */
  static async updateRefundStatus(
    bookingId: string,
    newStatus: "Pending" | "Completed",
    adminId: string
  ) {
    // First check if a cancellation record exists for this booking
    const existingCancellation = await db
      .select()
      .from(s.cancellations)
      .where(eq(s.cancellations.bookingId, bookingId))
      .limit(1);

    if (existingCancellation.length === 0) {
      throw new Error("No cancellation found for this booking");
    }

    await db.updateAsAdmin(
      adminId,
      s.cancellations,
      { refundStatus: newStatus as any },
      eq(s.cancellations.bookingId, bookingId)
    );

    return { success: "Refund status updated successfully" };
  }

  /**
   * Initiate refund and record cancellation
   */
  static async initiateRefund(
    bookingId: string,
    refundAmount: number,
    cancellationType: "Online" | "Offline",
    adminUser: any
  ) {
    const [cancellation] = await db
      .insert(s.cancellations)
      .values({
        bookingId,
        refundAmount,
        refundStatus: "Pending",
        cancellationType,
        referencePersonId: adminUser.id || null,
        adminCreatedBy: adminUser.id,
        adminUpdatedBy: adminUser.id,
      })
      .returning();

    await db
      .update(s.bookings)
      .set({
        status: "cancelled",
        updatedBy: adminUser.id,
      })
      .where(eq(s.bookings.id, bookingId));

    return cancellation;
  }

  /**
   * Get all payments for a Razorpay order
   */
  static async getPaymentDetail(orderId: string): Promise<any> {
    const key = process.env.RAZORPAY_KEY_ID!;
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${key}:${secret}`).toString("base64");
    const resp = await fetch(
      `https://api.razorpay.com/v1/orders/${orderId}/payments`,
      { headers: { Authorization: `Basic ${auth}`, 'X-App-Type': 'main' } }
    );
    return resp.json();
  }

  /**
   * Create a refund in Razorpay
   */
  static async createRefund(paymentId: string, amount: number): Promise<any> {
    const key = process.env.RAZORPAY_KEY_ID!;
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${key}:${secret}`).toString("base64");
    const resp = await fetch(
      `https://api.razorpay.com/v1/payments/${paymentId}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          'X-App-Type': 'main'
        },
        body: JSON.stringify({ amount: amount * 100 }),
      }
    );
    return resp.json();
  }

  /**
  * Create a Razorpay order
  */
  static async createRazorpayOrder(
    amount: number,
    receipt: string,
    notes?: Record<string, any>
  ): Promise<any> {
    console.log('🚀 STARTED FUNCTION 3 - createRazorpayOrder');
    console.log('💳 Razorpay order input:', { amount, receipt, notes });
    const key = process.env.RAZORPAY_KEY_ID!;
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${key}:${secret}`).toString("base64");

    const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        'X-App-Type': 'main',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Convert to paise
        currency: "INR",
        receipt: receipt,
        notes: notes || {},
      }),
    });

    if (!orderResponse.ok) {
      const errorData = await orderResponse.json();
      throw new Error(
        `Razorpay order creation failed: ${errorData.error?.description || "Unknown error"}`
      );
    }

    return orderResponse.json();
  }


  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // NOTIFICATION FUNCTIONS

  static getWhatsAppAlertData(booking: BookingDataDBFields, property: PropertyDataDBFields, customer: CustomerDataDBFields, toMobile: string) {
    if (toMobile) {
      toMobile = this.formatMobileWithCountryCode("+91", toMobile || "");
    }
    return {
      "phone": toMobile,
      "template": {
        "name": config.WHATSAPP_ALERT_TEMPLATE_NAME,
        "language": {
          "code": "en"
        },
        "components": [
          {
            "type": "body",
            "parameters": [
              { "type": "text", "text": booking.bookingSource || 'offline' },
              { "type": "text", "text": property.propertyName || 'unknown' },
              { "type": "text", "text": property.propertyCode || 'unknown' },
              { "type": "text", "text": booking.checkinDate || 'unknown' },
              { "type": "text", "text": booking.checkoutDate || 'unknown' },
              { "type": "text", "text": this.datediff(new Date(booking.checkinDate), new Date(booking.checkoutDate)).toString() },
              { "type": "text", "text": "Rs. " + (booking.rentalCharge + booking.extraGuestCharge + booking.gstAmount - booking.totalDiscount).toString() },
              { "type": "text", "text": (booking.adultCount + booking.childrenCount + booking.infantCount).toString() },
              { "type": "text", "text": (customer.firstName + " " + customer.lastName) || 'unknown' },
              { "type": "text", "text": (customer.mobileNumber || 'unknown') }
            ]
          }
        ]
      }
    };
  }

  static getWhatsAppCustomerConfirmationData(booking: BookingDataDBFields, property: PropertyDataDBFields, customer: CustomerDataDBFields, caretaker: User, manager: User, pdfUrl: string, areaName: string, cityName: string) {
    return {
      // "phone": this.formatMobileWithCountryCode("+91", customer.mobileNumber || ""),
      "phone":  customer.mobileNumber || "",
      "template": {
        "name": config.WHATSAPP_CONFIRMATION_TEMPLATE_NAME,
        "language": {
          "code": "en"
        },
        "components": [
          {
            type: "header",
            "parameters": [
              {
                "type": "document",
                "document": {
                  "link": pdfUrl,
                  "filename": `InstaFarms-Booking-${booking.id}.pdf`
                }
              }
            ]
          },
          {
            type: "body",
            parameters: [
              { "type": "text", "text": `${customer.firstName || ''} ${customer.lastName || ''}`.trim() }, // {{1}} - Customer name
              { "type": "text", "text": property.propertyName || '' }, // {{2}} - Property name
              { "type": "text", "text": booking.id }, // {{3}} - Booking ID
              { "type": "text", "text": property.propertyName || '' }, // {{4}} - Property name
              { "type": "text", "text": areaName + ", " + cityName || '' }, // {{5}} - Property area/city
              { "type": "text", "text": `${booking.checkinDate} ${property.checkinTime || ''}` }, // {{6}} - Check-in date & time
              { "type": "text", "text": `${booking.checkoutDate} ${property.checkoutTime || ''}` }, // {{7}} - Check-out date & time
              { "type": "text", "text": property.mapLink || 'Location not available' }, // {{8}} - Google map location
              { "type": "text", "text": caretaker?.firstName + " " + caretaker?.lastName || 'Not assigned' }, // {{9}} - Caretaker name
              { "type": "text", "text": caretaker?.mobileNumber || 'Not available' }, // {{10}} - Caretaker phone
              { "type": "text", "text": manager?.firstName + " " + manager?.lastName || 'Not assigned' }, // {{11}} - Manager name
              { "type": "text", "text": manager?.mobileNumber || 'Not available' }, // {{12}} - Manager phone
              { "type": "text", "text": config.SUPPORT_PHONE || '' }, // {{13}} - Support phone
            ]
          }
        ]
      }
    }
  }

  /**
   * Generate order PDF (placeholder - needs PDF generation implementation)
   */
  static async generateOrderPDF(
    bookingDetail: BookingDataDBFields,
    propertyDetail: PropertyDataDBFields,
    customerDetail: CustomerDataDBFields,
    caretakerDetail: User
  ): Promise<{ publicUrl: string; pdfBuffer: Buffer }> {
    // TODO: Implement PDF generation logic similar to old controller
    // For now, return a placeholder
    try {
      const bookingDays = this.datediff(new Date(bookingDetail.checkinDate), new Date(bookingDetail.checkoutDate));
      let refundPlans = await this.getRefundPlans(propertyDetail.id, new Date(bookingDetail.checkinDate), bookingDays)

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);


      const signatureImgLogo = await pdfDoc.embedPng(signatureImg);


      const pngLogoImage = await pdfDoc.embedPng(sitelogo);
      // Draw text on the page
      const fontSize = 12;
      const pageWidth = page.getWidth();
      const pageHeight = page.getHeight();

      page.drawRectangle({
        x: 15,
        y: 15,
        width: pageWidth - 30,
        height: pageHeight - 30,
        borderColor: rgb(0, 0, 0), // black border
        borderWidth: 1,  // Set border width
      });

      page.drawImage(pngLogoImage, {
        x: 30,
        y: pageHeight - 50,
        width: 50,  // Optional: Adjust the size of the image if needed
        height: 25,

      });
      page.drawText('Booking', {
        x: 375,
        y: pageHeight - 40,
        size: 20,
        color: rgb(0, 0, 0),
      });
      page.drawText('Confirmation', {
        x: 452,
        y: pageHeight - 40,
        size: 20,
        color: rgb(1, 0, 0),

      });

      page.drawText('Please present either an electronic or paper copy of your booking confirmation upon check-in.', {
        x: 235,
        y: pageHeight - 52,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawRectangle({
        x: 30,
        y: pageHeight - 75,
        width: pageWidth - 60,
        height: 14,
        color: rgb(0.8, 0.8, 0.8)
      });

      const words = ["InstaFarms", "InstaFarms", "InstaFarms", "InstaFarms", "InstaFarms", "InstaFarms"];
      let x = 40;
      const y = pageHeight - 71;
      const spacing = 93; // Adjust spacing here

      words.forEach((word) => {
        page.drawText(word, { x, y, size: 9, color: rgb(1, 1, 1) });
        x += spacing;
      });

      page.drawText('Booking ID :', {
        x: 30,
        y: pageHeight - 100,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawText(bookingDetail?.id, {
        x: 130,
        y: pageHeight - 100,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText('Lead Customer :', {
        x: 30,
        y: pageHeight - 120,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawText(customerDetail?.firstName + " " + customerDetail?.lastName, {
        x: 130,
        y: pageHeight - 120,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Customer's Mobile :", {
        x: 30,
        y: pageHeight - 140,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawText(customerDetail?.mobileNumber, {
        x: 130,
        y: pageHeight - 140,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Date of Booking :", {
        x: 30,
        y: pageHeight - 160,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawText(this.getFormattedDateTime(bookingDetail?.createdAt), {
        x: 130,
        y: pageHeight - 160,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Property :", {
        x: 30,
        y: pageHeight - 180,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });
      page.drawRectangle({
        x: 130,
        y: pageHeight - 185,
        width: 140,
        height: 15,
        borderColor: rgb(0.8, 0.8, 0.8), // black border
        borderWidth: 1,  // Set border width
      });


      page.drawText(propertyDetail?.propertyName || '', {
        x: 135,
        y: pageHeight - 180,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Address :", {
        x: 30,
        y: pageHeight - 205,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });


      page.drawRectangle({
        x: 130,
        y: pageHeight - 235,
        width: 140,
        height: 45,
        borderColor: rgb(0.8, 0.8, 0.8), // black border
        borderWidth: 1,  // Set border width
      });

      const addressfontSize = 8;
      const sectionX = 135; // Starting X position
      const sectionY = pageHeight - 200; // Starting Y position
      const sectionWidth = 135; // Width of the text area
      const lineHeight = addressfontSize * 1.2; // Line height

      const text = ' ' + (propertyDetail?.address || '');
      const addresswords = text.trim().split(/\s+/); // Split on one or more spaces
      let currentLine = '';
      const lines = [];

      for (const word of addresswords) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const testLineWidth = font.widthOfTextAtSize(testLine, addressfontSize);

        if (testLineWidth > sectionWidth) {
          if (currentLine) lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        lines.push(currentLine); // Push the last line
      }

      let currentY = sectionY;
      for (const line of lines) {
        page.drawText(line, {
          x: sectionX,
          y: currentY,
          size: addressfontSize,
          font,
          color: rgb(0, 0, 0),
        });
        currentY -= lineHeight; // Move down for the next line
      }


      page.drawText("Property Contact Number :", {
        x: 30,
        y: pageHeight - 250,
        size: 8,
        color: rgb(0.3, 0.3, 0.3)
      });

      page.drawRectangle({
        x: 130,
        y: pageHeight - 255,
        width: 140,
        height: 15,
        borderColor: rgb(0.8, 0.8, 0.8), // black border
        borderWidth: 1,  // Set border width
      });
      page.drawText('+91' + caretakerDetail?.mobileNumber, {
        x: 135,
        y: pageHeight - 250,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 280,
        y: pageHeight - 255,
        width: pageWidth - 310,
        height: 170,
        color: rgb(0.8, 0.8, 0.8)
      });

      page.drawText("Number of Nights :", {
        x: 290,
        y: pageHeight - 100,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 105,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });


      page.drawText(bookingDays + '', {
        x: 460,
        y: pageHeight - 100,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Number of Adults :", {
        x: 290,
        y: pageHeight - 120,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 125,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });

      page.drawText(bookingDetail?.adultCount + '', {
        x: 460,
        y: pageHeight - 120,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("Number of Children :", {
        x: 290,
        y: pageHeight - 140,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 145,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });
      page.drawText(bookingDetail?.childrenCount + '', {
        x: 460,
        y: pageHeight - 140,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Number of Infants :", {
        x: 290,
        y: pageHeight - 160,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 165,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });

      page.drawText(bookingDetail?.infantCount + '', {
        x: 460,
        y: pageHeight - 160,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("Total Guest Count :", {
        x: 290,
        y: pageHeight - 180,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 185,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });
      page.drawText(bookingDetail?.adultCount + bookingDetail?.childrenCount + bookingDetail?.infantCount + '', {
        x: 460,
        y: pageHeight - 180,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("Promotion :", {
        x: 290,
        y: pageHeight - 200,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 375,
        y: pageHeight - 205,
        width: 180,
        height: 15,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
      });

      page.drawText("For Full Promotion details and conditions see confirmation email", {
        x: 290,
        y: pageHeight - 220,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 30,
        y: pageHeight - 300,
        width: pageWidth - 60,
        height: 40,
        color: rgb(0.8, 0.8, 0.8)
      });
      if (refundPlans && Array.isArray(refundPlans) && refundPlans.length > 0) {
        page.drawText("Cancellation Date :", {
          x: 35,
          y: pageHeight - 275,
          size: 8,
          color: rgb(0, 0, 0)
        });
        page.drawText("Refund % :", {
          x: 62,
          y: pageHeight - 290,
          size: 8,
          color: rgb(0, 0, 0)
        });

        if (refundPlans[0]) {
          page.drawText(refundPlans[0].pdfheading, {
            x: 115,
            y: pageHeight - 275,
            size: 8,
            color: rgb(0, 0, 0)
          });
          page.drawText(refundPlans[0].value, {
            x: 135,
            y: pageHeight - 290,
            size: 8,
            color: rgb(0, 0, 0)
          });
        }

        if (refundPlans[1]) {
          page.drawText(refundPlans[1].pdfheading, {
            x: 215,
            y: pageHeight - 275,
            size: 8,
            color: rgb(0, 0, 0)
          });

          page.drawText(refundPlans[1].value, {
            x: 235,
            y: pageHeight - 290,
            size: 8,
            color: rgb(0, 0, 0)
          });
        }
        if (refundPlans[2]) {
          page.drawText(refundPlans[2].pdfheading, {
            x: 315,
            y: pageHeight - 275,
            size: 8,
            color: rgb(0, 0, 0)
          });

          page.drawText(refundPlans[2].value, {
            x: 335,
            y: pageHeight - 290,
            size: 8,
            color: rgb(0, 0, 0)
          });
        }
        if (refundPlans[3]) {
          page.drawText(refundPlans[3].pdfheading, {
            x: 415,
            y: pageHeight - 275,
            size: 8,
            color: rgb(0, 0, 0)
          });
          page.drawText(refundPlans[3].value, {
            x: 435,
            y: pageHeight - 290,
            size: 8,
            color: rgb(0, 0, 0)
          });
        }
      } else {
        page.drawText("Non Refundable", {
          x: 35,
          y: pageHeight - 275,
          size: 8,
          color: rgb(0, 0, 0)
        });
        page.drawText("On your selected dates", {
          x: 62,
          y: pageHeight - 290,
          size: 8,
          color: rgb(0, 0, 0)
        });
      }
      page.drawRectangle({
        x: 30,
        y: pageHeight - 320,
        width: pageWidth - 60,
        height: 15,
        color: rgb(0.8, 0.8, 0.8)
      });
      const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
      page.drawText("Cancellation policies are decided by the properties directly and they vary from Property to Property. Pls check the details clearly avoid any further inconvenience", {
        x: 35,
        y: pageHeight - 315,
        size: 7,
        font: italicFont,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 30,
        y: pageHeight - 430,
        width: pageWidth - 60,
        height: 100,
        borderColor: rgb(0.8, 0.8, 0.8)
      });

      page.drawText("Arrival :", {
        x: 35,
        y: pageHeight - 345,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 80,
        y: pageHeight - 350,
        width: 130,
        height: 15,
        color: rgb(0.8, 0.8, 0.8)
      });

      page.drawText(this.getFormattedDate(bookingDetail?.checkinDate), {
        x: 105,
        y: pageHeight - 345,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawText("Departure :", {
        x: 220,
        y: pageHeight - 345,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 280,
        y: pageHeight - 350,
        width: 130,
        height: 15,
        color: rgb(0.8, 0.8, 0.8)
      });
      page.drawText(this.getFormattedDate(bookingDetail?.checkoutDate), {
        x: 310,
        y: pageHeight - 345,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawText("Payment Details :", {
        x: 35,
        y: pageHeight - 365,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 40,
        y: pageHeight - 422,
        width: 370,
        height: 50,
        color: rgb(0.8, 0.8, 0.8)
      });



      page.drawText("Please Note:", {
        x: 45,
        y: pageHeight - 385,
        size: 8,
        color: rgb(1, 0, 0)
      });

      // need to check what is the actual amount being collected
      page.drawText("Payment for this booking has been collected by InstaFarms. Total Booking Fee: INR " + this.getCurrency(bookingDetail?.netOwnerRevenue), {
        x: 92,
        y: pageHeight - 385,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("Certain properties may collect an additional security deposit fee at the time of Check-In. If it's collected,", {
        x: 45,
        y: pageHeight - 395,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("it will be then refunded to the customer at check-out by the caretaker at the property.", {
        x: 45,
        y: pageHeight - 405,
        size: 8,
        color: rgb(0, 0, 0)
      });


      page.drawRectangle({
        x: 420,
        y: pageHeight - 425,
        width: 140,
        height: 90,
        borderColor: rgb(0.8, 0.8, 0.8)
      });


      page.drawImage(signatureImgLogo, {
        x: 423,
        y: pageHeight - 420,
        width: 134,  // Optional: Adjust the size of the image if needed
        height: 82,

      });

      page.drawText("Remarks :", {
        x: 30,
        y: pageHeight - 450,
        size: 10,
        color: rgb(0, 0, 0)
      });

      page.drawText("Caretaker will provide you with the details of the nearby restaurants from which you can order the food", {
        x: 30,
        y: pageHeight - 460,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("In case you have any specific query about the property or its facilities, you could reach out to the caretaker directly", {
        x: 30,
        y: pageHeight - 470,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("Caretaker has the right to deduct the security deposit fee if there's any damage to the property during your stay.", {
        x: 30,
        y: pageHeight - 480,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawRectangle({
        x: 30,
        y: pageHeight - 590,
        width: pageWidth - 60,
        height: 100,
        borderColor: rgb(0.8, 0.8, 0.8)
      });

      page.drawText("Notes", {
        x: 35,
        y: pageHeight - 500,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText(".", {
        x: 33,
        y: pageHeight - 510,
        size: 50,
        color: rgb(0, 0, 0)
      });

      page.drawText("IMPORTANT:", {
        x: 47,
        y: pageHeight - 510,
        size: 8,
        color: rgb(1, 0, 0)
      });

      page.drawText("At check-in, you must present a valid government ID with address for all the guests who are going to stay Failure to do so may", {
        x: 97,
        y: pageHeight - 510,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("result in your reservation not being honoured. Guests also have to ensure that there should not be any damage to the assets of the property.", {
        x: 35,
        y: pageHeight - 520,
        size: 8,
        color: rgb(0, 0, 0)
      });
      page.drawText("In case of a damage, customers will have to foot the bill for the same.", {
        x: 35,
        y: pageHeight - 530,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText(".", {
        x: 33,
        y: pageHeight - 540,
        size: 50,
        color: rgb(0, 0, 0)
      });

      page.drawText("Although the bookings are usually honoured, there's a rare possibility of double bookings. In such cases, InstaFarms will try to accommodate the ", {
        x: 47,
        y: pageHeight - 540,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("guests in a different property that's suitable. If we can't do that, there will be a full refund without any sort of hassle.", {
        x: 35,
        y: pageHeight - 550,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText(".", {
        x: 33,
        y: pageHeight - 560,
        size: 50,
        color: rgb(0, 0, 0)
      });

      page.drawText("The total price for this booking does not include barbecue, bonfire etc. The property will bill you directly.", {
        x: 47,
        y: pageHeight - 560,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText(".", {
        x: 33,
        y: pageHeight - 570,
        size: 50,
        color: rgb(0, 0, 0)
      });

      page.drawText("It is absolutely the responsibility of all the guests to ensure that all the laws of the land are properly followed. InstaFarms will not be responsible ", {
        x: 47,
        y: pageHeight - 570,
        size: 8,
        color: rgb(0, 0, 0)
      });

      page.drawText("for any kind of breach wrt to the policies of the property or the laws of the land. Client has to take due caution in ensuring the same.", {
        x: 35,
        y: pageHeight - 580,
        size: 8,
        color: rgb(0, 0, 0)
      });

      // Serialize the PDF to a Uint8Array
      const pdfBytes = await pdfDoc.save();
      const pdfBuffer = Buffer.from(pdfBytes);

      const fileName = `orders/${bookingDetail.id}.pdf`;
      const file = bucket.file(fileName);
      await file.save(pdfBuffer, {
        metadata: { contentType: "application/pdf" },
      });

      await file.makePublic();
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${file.name}`;

      return { publicUrl: publicUrl, pdfBuffer: pdfBuffer }
    } catch (error) {
      return { publicUrl: '', pdfBuffer: Buffer.from('') }
    }
    // return {
    //   publicUrl: "https://placeholder.com/order.pdf",
    //   pdfBuffer: Buffer.from("PDF content placeholder"),
    // };
  }

  /**
   * Generate order HTML email (placeholder - needs email template implementation)
   */
  static async generateOrderHTMLEmail(
    bookingDetail: BookingDataDBFields,
    propertyDetail: PropertyDataDBFields,
    customerDetail: CustomerDataDBFields,
    caretaker: User,
    owner: User
  ): Promise<string> {
    // TODO: Implement HTML email template generation similar to old controller
    // For now, return a placeholder
    try {
      let InstaFarmsSetting = {
        support_phone: config.SUPPORT_PHONE
      }

      const photoUrl = await db.select({ url: s.photos.photoUrl })
        .from(s.photos)
        .innerJoin(s.propertyPhotos, eq(s.photos.id, s.propertyPhotos.photoId))
        .innerJoin(s.properties, eq(s.propertyPhotos.propertyId, s.properties.id))
        .where(eq(s.properties.id, propertyDetail.id))
        .limit(1);

      const bookingDays = this.datediff(new Date(bookingDetail.checkinDate), new Date(bookingDetail.checkoutDate));

      const discountPlans = await db
        .select({
          discountPlan: s.discountPlans,
          discountValue: s.discountPlansValues,
        })
        .from(s.propertyDiscountPlans)
        .leftJoin(
          s.discountPlans,
          eq(s.propertyDiscountPlans.discountPlanId, s.discountPlans.id)
        )
        .leftJoin(
          s.discountPlansValues,
          eq(s.discountPlans.id, s.discountPlansValues.discountPlanId)
        )
        .where(
          and(
            eq(s.propertyDiscountPlans.propertyId, propertyDetail.id),
            eq(s.discountPlans.isActive, true)
          )
        );

      let applicableDiscountPercentage = 0;

      for (const plan of discountPlans) {
        if (plan.discountValue && bookingDays >= plan.discountValue.minDays) {
          const discountPercentage = parseFloat(
            plan.discountValue.discountPercentage?.toString() || "0"
          );
          if (discountPercentage > applicableDiscountPercentage) {
            applicableDiscountPercentage = discountPercentage;
          }
        }
      }

      let refundPlans = await this.getRefundPlans(propertyDetail.id, new Date(bookingDetail.checkinDate), bookingDays)

      let pricePayload = {
        propertyItem: propertyDetail,
        startdate: bookingDetail.checkinDate,
        enddate: bookingDetail.checkoutDate,
        adult: bookingDetail ? bookingDetail.adultCount : 0,
        children: bookingDetail.childrenCount ? bookingDetail.childrenCount : 0,
        infant: bookingDetail.infantCount ? bookingDetail.infantCount : 0,
      }
      // let propertyPrice = this.calculatePropertyPrice(pricePayload);
      let propertyPrice = {
        allGuestCount: pricePayload.adult + pricePayload.children + pricePayload.infant,
        bookingAmount: (bookingDetail?.netOwnerRevenue || 0) + (bookingDetail.paymentGatewayCharge || 0) + (bookingDetail.otaCommission || 0),
        bookingDays: bookingDays,
        PriceBreakDown: {
          totalExtraPrice: bookingDetail.extraGuestCharge,
          totalDiscount: bookingDetail.totalDiscount,
          nightsDiscountsFee: bookingDetail.multipleNightsDiscount,
          nightsDiscountsFeePer: applicableDiscountPercentage,
          totalPriceOrigional: bookingDetail.rentalCharge + bookingDetail.extraGuestCharge
        }
      };


      let TotalGuestCount = bookingDetail?.adultCount + bookingDetail?.childrenCount + bookingDetail?.infantCount

      let cityInfo = propertyDetail.cityId ? await db.select({ city: s.cities }).from(s.cities).where(eq(s.cities.id, propertyDetail.cityId)).limit(1) : [];
      let areaInfo = propertyDetail.areaId ? await db.select({ area: s.areas }).from(s.areas).where(eq(s.areas.id, propertyDetail.areaId)).limit(1) : [];
      let checkInTime = propertyDetail.checkinTime ? this.convertToAmPm(propertyDetail.checkinTime) : '02:00 PM'
      let checkOutTime = propertyDetail.checkoutTime ? this.convertToAmPm(propertyDetail.checkoutTime) : '11:00 AM'
      let propertyImage = photoUrl[0] ? photoUrl[0].url : ''
      let propertyLink = (Array.isArray(cityInfo) && Array.isArray(areaInfo) && cityInfo[0] && areaInfo[0]) ? this.getPropertyUrl(`/${cityInfo[0].city.city}/${areaInfo[0].area.area}/${propertyDetail.slug}`) : ''
      let emailHTML = "<div style='font-size: 14px;color: #000000; background-color:#f6f8fc;float:left;width:100%;margin:0;padding:20px 0;'>"

      emailHTML += "<div style='float:left;width:100%;text-align: center;'>"
      emailHTML += "<img src='https://firebasestorage.googleapis.com/v0/b/jarvis-a6aba.appspot.com/o/instafarms-logo.png?alt=media' style='width:100px;height:auto' width='100' height='50'>"
      emailHTML += "</div>"

      emailHTML += "<div style='text-align:center;background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;border-top:6px solid #8c684d'>"
      emailHTML += "<h1 style='margin:50px 0px;font-weight:bold;font-size:20px;color: #000000;'>Your booking is now confirmed!</h1>"
      emailHTML += "<p style='margin:0px;font-size:14px;color: #000000;'>Hi " + customerDetail?.firstName + ",</p>"
      emailHTML += "<p style='font-size:14px;color: #000000;;margin:30px 0px;'>For reference, your booking ID is " + bookingDetail?.id + ". To view, cancel, or modify your booking, use our easy self service.</p>"
      emailHTML += "<a style='margin-bottom:20px;display: inline-block; text-decoration:none;background-color:  #8c684d;padding:15px 50px;border-radius: 10px;color: #fff;' href='https://instafarms.in/my-bookings'>Manage my booking</a>"

      emailHTML += "<div style='float:left;text-align:center;padding:20px 0;margin:0;width:100%;background-color:#f6f8fc;'>"
      emailHTML += "<p style='margin:0px; font-size:12px;color: #000000;'>Note to the property:</p>"
      emailHTML += "<p style='margin:0px;font-size:12px;color: #000000;'>Allotment under instafarms.in reservation number " + bookingDetail?.id + "</p>"

      emailHTML += "</div>"
      emailHTML += "</div>"



      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000000;';>" + propertyDetail?.propertyCode + "</h2>"
      emailHTML += "<div style='margin:20px 0px;width:100%;float:left;'>"
      emailHTML += "<div style='width:30%;float:left;'>"

      emailHTML += '<img role="img" aria-label="' + propertyDetail?.propertyCode + '" src="' + `${propertyImage}` + '" style="display:block;max-width:100%;width:225px;height:auto;object-fit:cover;border-radius:10px" width="225" height="225" data-bit="iit">'
      emailHTML += "</div>"
      emailHTML += "<div style='width:60%;float:left;margin-left: 5%;'>"
      emailHTML += "<p style='margin:0px;font-size:14px;color: #000000;'>" + propertyDetail?.address + "</p>"
      emailHTML += "<p style='margin:0px;font-size:14px;color: #000000;'><a style='text-decoration: none;' href=" + 'https://www.google.com/maps?q=' + propertyDetail?.latitude + ',' + propertyDetail?.longitude + ">Google Map Location Link</a></p>"
      emailHTML += "</div>"

      emailHTML += "</div>"
      emailHTML += "<div style='margin:20px 0px;width:100%;float:left;border-top: 1px solid #e2e2e2;border-bottom: 1px solid #e2e2e2;'>"
      emailHTML += "<div style='margin:5px 0px;width:49%;float:left;text-align: left;'>"
      emailHTML += "<p style='color: #000000;'><b>Check in</b></p>"
      emailHTML += "<p style='margin:0px;color: #000000;'>" + this.getFormattedDate(bookingDetail?.checkinDate) + "</p>"
      emailHTML += "<p style='margin:0px;color: #000000;'>(after " + checkInTime + ")</p>"
      emailHTML += " </div>"
      emailHTML += "<div style='margin:5px 0px;width:49%;float:left;text-align: right;border-left: 1px solid #e2e2e2;'>"
      emailHTML += "<p style='color: #000000;'><b>Check out</b></p>"
      emailHTML += "<p style='margin:0px;color: #000000;'>" + this.getFormattedDate(bookingDetail?.checkoutDate) + "</p>"
      emailHTML += "<p style='margin:0px;color: #000000;'>(before  " + checkOutTime + ")</p>"
      emailHTML += " </div>"
      emailHTML += "</div>"
      emailHTML += "<p style='color: #000000;'>You can also easily find out about the property policies, amenities and other FAQs on the <a href='https://instafarms.in" + propertyLink + "'>Property Page</a></p>"
      emailHTML += "<h3 style='margin:20px 0px;font-weight:bold;font-size:20px;color: #000000'>Contact property</h3>"
      emailHTML += "<pstyle='color: #000000;'>For any questions related to the property, please contact them directly.</p>"
      emailHTML += "<p style='border-radius:10px;margin:20px 0px;font-weight:bold;color: #000000;border: 1px solid #e2e2e2;text-align: center;padding:25px 0px;'>";

      if (caretaker && caretaker.mobileNumber) {
        emailHTML += "<a style='margin-bottom:10px;display: inline-block; text-decoration:none;color: #000;' href=" + 'tel:' + caretaker?.mobileNumber + ">Property Caretaker Number: " + caretaker?.mobileNumber + "</a><br>";
      }

      if (owner && owner.mobileNumber) {
        emailHTML += "<a style='margin-bottom:10px;display: inline-block; text-decoration:none;color: #000;' href=" + 'tel:' + owner?.mobileNumber + ">Property Owner Number: " + owner?.mobileNumber + "</a><br>";
      }
      emailHTML += "<a style='margin-bottom:10px;display: inline-block; text-decoration:none;color: #000;' href=" + 'tel:' + InstaFarmsSetting?.support_phone + ">InstaFarms Support Number: " + InstaFarmsSetting?.support_phone + "</a>";
      emailHTML += "</p>"

      /*
      emailHTML +="<h3 style='margin:20px 0px;font-weight:bold;font-size:20px;color: #000000'>Important Information</h3>"
      emailHTML +="<p style='color: #000000;'>Please note that any changes in tax structure due to government policies will result in revised taxes, which will be applicable to all reservations and will be charged additionally during check out.</p>"
      
      */
      emailHTML += "</div>"



      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"

      emailHTML += "<h2 style='margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000000';>Booking Information</h2>"

      emailHTML += "<div style='width: 100%;margin: 20px 0px 10px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Number of Nights</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + this.datediff(new Date(bookingDetail.checkinDate), new Date(bookingDetail.checkoutDate)) + "</div>"
      emailHTML += "</div>"

      emailHTML += "<div style='width: 100%;margin: 20px 0px 10px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Lead guest</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + customerDetail?.firstName + "</div>"
      emailHTML += "</div>"


      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Number of Adults</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + bookingDetail.adultCount + "</div>"
      emailHTML += "</div>"

      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Number of Children</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + bookingDetail.childrenCount + "</div>"
      emailHTML += "</div>"

      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += " <div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Number of Infants</div>"
      emailHTML += " <div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + bookingDetail.infantCount + "</div>"
      emailHTML += "</div>"

      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Total Guest Count</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + TotalGuestCount + "</div>"
      emailHTML += "</div>"

      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Number of Rooms</div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>" + propertyDetail?.bedroomCount + "</div>"
      emailHTML += "</div>"

      if (bookingDetail.specialRequests) {
        emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:0px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
        emailHTML += "<div style='width: 100%;text-align: left;float: left;padding-left: 10px;color: #000000'>Special request</div>"

        emailHTML += "<div style='width: 100%;text-align: left;float: left;padding-left: 10px;color: #000000'>" + bookingDetail?.specialRequests ? bookingDetail?.specialRequests : '' + "</div>"
        emailHTML += "</div>"
      }

      emailHTML += "</div>"


      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='margin:30px 0px 15px;font-weight:bold;font-size:20px;color: #000000';>Cancellation Policy</h2>"

      // Fix: Ensure refundPlans is a valid array and use strict equality for comparison
      if (Array.isArray(refundPlans) && refundPlans.length > 0) {
        refundPlans.forEach((plan, index) => {
          if (plan) {
            let sectionColor = '#ff0000';  // Default red

            if (plan.refund === 0) {
              sectionColor = '#ff0000';    // Red for 0%
            } else if (plan.refund === 100) {
              sectionColor = '#008000';    // Green for 100%
            } else if (plan.refund > 0 && plan.refund < 100) {
              sectionColor = '#ffa500';    // Orange for partial
            }

            emailHTML += `<div style='width:100%;border-left:5px solid ${sectionColor};margin-bottom:15px;padding-left:10px'>`;
            emailHTML += `<p style='width:100%;margin:5px 0 0 0;color:${sectionColor};'>${plan.value}</p>`;
            emailHTML += `<p style='width:100%;margin:0 0 5px 0;'>${plan.heading}</p>`;
            emailHTML += `</div>`;
          }
        });
      } else {
        emailHTML += "<div style='width:100%;border-left:5px solid #ff0000;margin-bottom:15px;padding-left:10px'>";
        emailHTML += "<p style='width:100%;margin:5px 0 0 0;color: #ff0000'>Non Refundable</p>"
        emailHTML += "<p style='width:100%;margin:0 0 5px 0;color: #000000'>0% Refund if you cancel this booking as the booking date is very close to the date of staying.</p>"
        emailHTML += "</div>";
      }




      emailHTML += "</div>"

      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='float: left;width: 100%; margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000000';>Your booking is confirmed</h2>"

      emailHTML += "<div style='width: 100%;margin: 20px 0px 10px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>" + propertyPrice?.allGuestCount + " guest(s) X " + propertyPrice.bookingDays + " night(s)</div>"

      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>INR " + this.getCurrency(propertyPrice.PriceBreakDown?.totalPriceOrigional) + "</div>"
      emailHTML += "</div>"


      if (propertyPrice.PriceBreakDown?.totalExtraPrice > 0) {
        emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
        emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Extra's Price for " + propertyPrice?.bookingDays + " nights</div>"
        emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>INR " + this.getCurrency(propertyPrice?.PriceBreakDown?.totalExtraPrice) + "</div>"
        emailHTML += "</div>"
      }
      if (propertyPrice.PriceBreakDown?.totalDiscount > 0) {

        emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
        emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>Discount</div>"
        emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>INR " + this.getCurrency(propertyPrice.PriceBreakDown?.totalDiscount) + "</div>"
        emailHTML += "</div>"

      }



      if (propertyPrice.PriceBreakDown?.nightsDiscountsFee > 0) {

        emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
        emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'>" + propertyPrice.bookingDays + " Night Discounts (" + propertyPrice.PriceBreakDown?.nightsDiscountsFeePer + "%)</div>"
        emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>INR " + this.getCurrency(propertyPrice.PriceBreakDown?.nightsDiscountsFee) + "</div>"
        emailHTML += "</div>"

      }




      emailHTML += "<div style='width: 100%;margin: 10px 0px;border-bottom:1px solid #e2e2e2;float: left;padding-bottom: 10px;'>"
      emailHTML += "<div style='width: 40%;text-align: left;float: left;padding-left: 10px;color: #000000'><b>Total Charge</b></div>"
      emailHTML += "<div style='width: 40%;text-align: right;float: right;padding-right: 10px;color: #000000'>INR " + this.getCurrency(propertyPrice.bookingAmount) + "</div>"
      emailHTML += "</div>"



      emailHTML += "</div>"

      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000000';>Manage my booking</h2>"
      emailHTML += "<p style='color: #000000'>Using our convenient self-service, you can sign into your account any time to re-send confirmations, get a receipt, make requests, cancel your booking, change dates or amend guest name.</p>"
      emailHTML += "</div>"

      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000';>Need more information or support?</h2>"
      emailHTML += "<p style='color: #000000'>Keep your booking reference number " + bookingDetail?.id + " handy and within reach. You'll need it if you would like to contact our customer support.</p>"

      emailHTML += "<p style='color: #000000'>If you think you need more support for your booking, you can reach out to the Instafarms Official Support on Whatsapp @ " + config.SUPPORT_PHONE + "</p>"
      emailHTML += "</div>"

      emailHTML += "<div style='background-color:#fff;float:left;padding:5%;margin:20px 5%;border:1px solid #e2e2e2;border-radius: 10px;min-height: 200px;width:80%;'>"
      emailHTML += "<h2 style='margin:30px 0px 0px;font-weight:bold;font-size:20px;color: #000';>Important Notes</h2>"
      emailHTML += "<ul style='padding:0px 0px 0px 5px'>"
      emailHTML += "<li style='margin-bottom: 5px;'><span style='color: red;'>Important notice:</span>At check-in, you must present a valid government ID with address for all the guests who are going to stay Failure to do so may result in your reservation not being honoured. Guests also have to ensure that there should not be any damage to the assets of the property. In case of a damage, customers will have to foot the bill for the same.</li>"
      emailHTML += "<li style='margin-bottom: 5px;'>Although the bookings are usually honoured, there's a rare possibility of double bookings. In such cases, InstaFarms will try to accommodate the  guests in a different property that's suitable. If we can't do that, there will be a full refund without any sort of hassle.</li>"
      emailHTML += "<li style='margin-bottom: 5px;'>The total price for this booking does not include barbecue, bonfire etc. The property will bill you directly.</li>"
      emailHTML += "<li style='margin-bottom: 5px;'>It is absolutely the responsibility of all the guests to ensure that all the laws of the land are properly followed. InstaFarms will not be responsible for any kind of breach wrt to the policies of the property or the laws of the land. Client has to take due caution in ensuring the same.</li>"
      emailHTML += "</ul>"


      emailHTML += "</div>"

      emailHTML += "<p style='width: 100%;text-align: center;margin: 0;float:left;font-size:12px'>This is a post-only mailing. Please do not respond to this message.</p>"

      emailHTML += "<p style='width: 100%;text-align: center;margin: 0;float:left;font-size:12px'>We notified " + propertyDetail?.propertyCode + " (" + propertyDetail?.propertyCode + ") of your upcoming booking. We wish you a pleasant stay.</p>"



      emailHTML += "</div>"

      return emailHTML
    } catch (error) {
      console.log(`Error in generateOrderHTMLEmail: ${error}`)
      return ''
    }
    // return "<html>...order email...</html>";
  }

  /**
   * Generate detailed WhatsApp message content for booking confirmation
   */
  static async generateOrderWhatsappMessage(
    bookingDetail: BookingDataDBFields,
    propertyDetail: PropertyDataDBFields,
    customerDetail: CustomerDataDBFields,
    caretaker: User,
    owner: User,
    manager: User,
    pdfUrl: string,
    areaName: string,
    cityName: string
  ): Promise<string> {
    try {
      const bookingDays = this.datediff(new Date(bookingDetail.checkinDate), new Date(bookingDetail.checkoutDate));
      const totalGuestCount = bookingDetail.adultCount + bookingDetail.childrenCount + bookingDetail.infantCount;
      const totalAmount = bookingDetail.rentalCharge + bookingDetail.extraGuestCharge + bookingDetail.gstAmount - bookingDetail.totalDiscount;

      let whatsappMessage = `🏡 *InstaFarms Booking Confirmation*\n\n`;
      whatsappMessage += `Dear ${customerDetail.firstName} ${customerDetail.lastName},\n\n`;
      whatsappMessage += `✅ Your booking has been confirmed!\n\n`;
      whatsappMessage += `📋 *Booking Details:*\n`;
      whatsappMessage += `• Booking ID: ${bookingDetail.id}\n`;
      whatsappMessage += `• Property: ${propertyDetail.propertyName} (${propertyDetail.propertyCode})\n`;
      whatsappMessage += `• Location: ${areaName}, ${cityName}\n`;
      whatsappMessage += `• Address: ${propertyDetail.address}\n\n`;

      whatsappMessage += `📅 *Stay Details:*\n`;
      whatsappMessage += `• Check-in: ${this.getFormattedDate(bookingDetail.checkinDate)} (${propertyDetail.checkinTime || '02:00 PM'})\n`;
      whatsappMessage += `• Check-out: ${this.getFormattedDate(bookingDetail.checkoutDate)} (${propertyDetail.checkoutTime || '11:00 AM'})\n`;
      whatsappMessage += `• Duration: ${bookingDays} night(s)\n`;
      whatsappMessage += `• Guests: ${totalGuestCount} (${bookingDetail.adultCount} Adults, ${bookingDetail.childrenCount} Children, ${bookingDetail.infantCount} Infants)\n\n`;

      whatsappMessage += `💰 *Payment Summary:*\n`;
      whatsappMessage += `• Total Amount: ₹${totalAmount.toFixed(2)}\n`;
      whatsappMessage += `• Rental Charge: ₹${bookingDetail.rentalCharge}\n`;
      if (bookingDetail.extraGuestCharge > 0) {
        whatsappMessage += `• Extra Guest Charge: ₹${bookingDetail.extraGuestCharge}\n`;
      }
      if (bookingDetail.totalDiscount > 0) {
        whatsappMessage += `• Discount: ₹${bookingDetail.totalDiscount}\n`;
      }
      whatsappMessage += `• GST: ₹${bookingDetail.gstAmount}\n\n`;

      whatsappMessage += `📞 *Contact Information:*\n`;
      if (caretaker && caretaker.id && caretaker.mobileNumber) {
        whatsappMessage += `• Caretaker: ${caretaker.firstName} ${caretaker.lastName} - ${caretaker.mobileNumber}\n`;
      }
      if (owner && owner.id && owner.mobileNumber) {
        whatsappMessage += `• Property Owner: ${owner.firstName} ${owner.lastName} - ${owner.mobileNumber}\n`;
      }
      if (manager && manager.id && manager.mobileNumber) {
        whatsappMessage += `• Manager: ${manager.firstName} ${manager.lastName} - ${manager.mobileNumber}\n`;
      }
      whatsappMessage += `• InstaFarms Support: ${config.SUPPORT_PHONE}\n\n`;

      whatsappMessage += `📍 *Location:*\n`;
      whatsappMessage += `Google Maps: ${propertyDetail.mapLink || 'https://www.google.com/maps?q=' + propertyDetail.latitude + ',' + propertyDetail.longitude}\n\n`;

      whatsappMessage += `📄 *Booking Confirmation PDF:*\n`;
      whatsappMessage += `Download your booking confirmation: ${pdfUrl}\n\n`;

      whatsappMessage += `🔗 *Manage Your Booking:*\n`;
      whatsappMessage += `Visit: https://instafarms.in/my-bookings\n\n`;

      whatsappMessage += `⚠️ *Important Notes:*\n`;
      whatsappMessage += `• Please carry a valid government ID for all guests\n`;
      whatsappMessage += `• Check-in time: ${propertyDetail.checkinTime || '02:00 PM'}\n`;
      whatsappMessage += `• Check-out time: ${propertyDetail.checkoutTime || '11:00 AM'}\n`;
      whatsappMessage += `• For any queries, contact InstaFarms support\n\n`;

      whatsappMessage += `Thank you for choosing InstaFarms! We wish you a pleasant stay! 🏡✨`;

      return whatsappMessage;
    } catch (error) {
      console.log(`Error in generateOrderWhatsappMessage: ${error}`);
      return `Your booking ${bookingDetail.id} has been confirmed for ${propertyDetail.propertyName}. Download your confirmation: ${pdfUrl}`;
    }
  }

  /**
   * Send WhatsApp notification (placeholder - needs WhatsApp integration)
   */
  static async sendWhatsAppNotification(
    data: any
  ): Promise<void> {
    // TODO: Integrate with WhatsApp API or service to send notification
    try {
      const response = await WhatsappService.sendWhatsappMessage(data);
      console.log(`WhatsApp to ${response.data.data.contacts[0].waId}`);
    } catch (error) {
      console.log(`Error in sendWhatsAppNotification: ${error}`);
    }

    // console.log(`WhatsApp to ${to}: ${message}`);
  }

  /**
   * Send email notification (placeholder - needs email service integration)
   */
  static async sendEmailNotification(
    data: any
  ): Promise<void> {
    try {
      // TODO: Integrate with email service (e.g., SendGrid, SES) to send emails
      await EmailService.emailNotification(data);
      console.log(`✅ Email sent successfully to ${data.to} with subject: ${data.subject}`);
    } catch (error) {
      console.error(`❌ Failed to send email to ${data.to}:`, error instanceof Error ? error.message : String(error));
      throw error; // Re-throw to be handled by the calling function
    }
  }

  /**
   * Consolidated function to send all booking confirmation notifications
   * Uses all four notification functions: generateOrderHTMLEmail, generateOrderPDF, 
   * sendEmailNotification, and sendWhatsAppNotification
   */
  static async sendBookingConfirmation(
    booking: BookingDataDBFields,
    property: PropertyDataDBFields,
    customer: CustomerDataDBFields,
    caretaker: User,
    owner: User,
    manager: User,
    areaName: string,
    cityName: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🚀 STARTED NOTIFICATION FUNCTION - sendBookingConfirmation');
      console.log(`📋 Starting booking confirmation notifications for booking ${booking.id}`);
      console.log('📧 Notification recipients:', {
        customerEmail: customer.email,
        ownerEmail: owner.email,
        managerEmail: manager.email,
        caretakerEmail: caretaker.email
      });

      // 1. Generate PDF
      console.log('📝 Generating PDF for booking...');
      const { publicUrl: pdfUrl, pdfBuffer: pdfBuffer } = await this.generateOrderPDF(
        booking,
        property,
        customer,
        caretaker
      );
      console.log('📝 PDF generated successfully:', { pdfUrl: pdfUrl ? 'Generated' : 'Failed' });

      // 2. Generate HTML email content
      console.log('📧 Generating HTML email content...');
      const emailHtml = await this.generateOrderHTMLEmail(
        booking,
        property,
        customer,
        caretaker,
        owner
      );
      console.log('📧 HTML email content generated successfully');

      // 3. Send email notification to customer with HTML content and PDF attachment
      const customerEmail = customer.email || "";
      if (customerEmail) {
        const emailData = {
          from: config.EMAIL_SERVICE_SENDER_EMAIL,
          to: customerEmail,
          subject: `Booking Confirmation For Property ${property.propertyCode} ${property.propertyName}`,
          html: emailHtml,
          attachments: [
            {
              filename: `${booking.id}.pdf`,
              content: pdfBuffer,
              encoding: 'base64',
            },
          ],
        };

        console.log('📧 Sending email notification to customer...');
        await this.sendEmailNotification(emailData);
        console.log(`✅ Email notification sent to customer: ${customerEmail}`);
      } else {
        console.log(`⚠️ No email address found for customer ${customer.id}`);
      }

      // 4. Generate detailed WhatsApp message content
      // console.log('📱 Generating WhatsApp message content...');
      // const whatsappMessage = await this.generateOrderWhatsappMessage(
      //   booking,
      //   property,
      //   customer,
      //   caretaker,
      //   owner,
      //   manager,
      //   pdfUrl,
      //   areaName,
      //   cityName
      // );
      // console.log('📱 WhatsApp message content generated successfully');

      // 5. Send WhatsApp notification to customer using template
      console.log('📱 Preparing WhatsApp customer confirmation data...');
      const whatsappCustomerConfirmationData = this.getWhatsAppCustomerConfirmationData(
        booking,
        property,
        customer,
        caretaker,
        manager,
        pdfUrl,
        areaName,
        cityName
      );
      console.log('📱 Customer WhatsApp data prepared:', { customerMobile: customer.mobileNumber });

      console.log('📱 Sending WhatsApp notification to customer...');
      await this.sendWhatsAppNotification(whatsappCustomerConfirmationData);
      console.log(`✅ WhatsApp template notification sent to customer: ${customer.mobileNumber}`);

      // 6. Send WhatsApp alerts to property stakeholders (owners, caretakers, managers)
      console.log('📱 Preparing WhatsApp alert data for stakeholders...');
      const bookingAlertWhatsappData = this.getWhatsAppAlertData(booking, property, customer, "");
      console.log('📱 WhatsApp alert data prepared');

      // Send to owners
      if (owner && owner.id && owner.mobileNumber) {
        console.log('📱 Sending WhatsApp alert to owner:', owner.mobileNumber);
        bookingAlertWhatsappData.phone = this.formatMobileWithCountryCode("+91", owner.mobileNumber);
        await this.sendWhatsAppNotification(bookingAlertWhatsappData);
        console.log(`✅ WhatsApp alert sent to owner: ${owner.mobileNumber}`);
      } else {
        console.log('⚠️ No owner mobile number found, skipping owner WhatsApp alert');
      }

      // Send to caretakers
      if (caretaker && caretaker.id && caretaker.mobileNumber) {
        console.log('📱 Sending WhatsApp alert to caretaker:', caretaker.mobileNumber);
        bookingAlertWhatsappData.phone = this.formatMobileWithCountryCode("+91", caretaker.mobileNumber);
        await this.sendWhatsAppNotification(bookingAlertWhatsappData);
        console.log(`✅ WhatsApp alert sent to caretaker: ${caretaker.mobileNumber}`);
      } else {
        console.log('⚠️ No caretaker mobile number found, skipping caretaker WhatsApp alert');
      }

      // Send to managers
      if (manager && manager.id && manager.mobileNumber) {
        console.log('📱 Sending WhatsApp alert to manager:', manager.mobileNumber);
        bookingAlertWhatsappData.phone = this.formatMobileWithCountryCode("+91", manager.mobileNumber);
        await this.sendWhatsAppNotification(bookingAlertWhatsappData);
        console.log(`✅ WhatsApp alert sent to manager: ${manager.mobileNumber}`);
      } else {
        console.log('⚠️ No manager mobile number found, skipping manager WhatsApp alert');
      }

      console.log(`✅ All booking confirmation notifications sent successfully for booking ${booking.id}`);
      console.log('✅ ENDED NOTIFICATION FUNCTION - sendBookingConfirmation');
      return { success: true };

    } catch (error) {
      console.error(`Error in sendBookingConfirmation for booking ${booking.id}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  // ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

}

export default BookingService;
