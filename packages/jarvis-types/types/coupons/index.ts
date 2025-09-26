export * from "./coupon.api.ts";

// Re-export coupon types from services
export type {
  CreateCouponInput,
  UpdateCouponInput,
  CreatePropertyCouponInput,
  UpdatePropertyCouponInput,
  CouponData,
  PropertyCouponData,
  PropertyCouponWithDetailsData,
  CouponCalculationResult,
} from "@repo/services/coupon-service";
