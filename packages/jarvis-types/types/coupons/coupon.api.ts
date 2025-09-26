import type {
  CouponData,
  PropertyCouponData,
  PropertyCouponWithDetailsData,
  CouponCalculationResult,
} from "@repo/services/coupon-service";

export interface CouponApiRequestBody {
  getPropertyCouponsDb: { propertyId: string };
  createCouponDb: {
    name: string;
    code: string;
    discountPercentage?: number;
    flatDiscount?: number;
    minBookingAmount?: number;
    maxDiscountAmount?: number;
    applicableDays?: string[];
    isActive?: boolean;
    maxUses?: number;
  };
  updateCouponDb: {
    id: string;
    name?: string;
    code?: string;
    discountPercentage?: number;
    flatDiscount?: number;
    minBookingAmount?: number;
    maxDiscountAmount?: number;
    applicableDays?: string[];
    isActive?: boolean;
    maxUses?: number;
  };
  deleteCouponDb: { id: string };
  addPropertyCouponDb: {
    propertyId: string;
    couponId: string;
    allowed?: boolean;
  };
  updatePropertyCouponDb: {
    propertyId: string;
    couponId: string;
    allowed: boolean;
  };
  removePropertyCouponDb: {
    propertyId: string;
    couponId: string;
  };
  calculateCouponDiscountDb: {
    propertyId: string;
    couponCode: string;
    bookingAmount: number;
    bookingDays: number;
  };
  getAllCouponsDb: {};
  getUserCouponsDb: {};
}

export interface CouponApiResponseBody {
  getPropertyCouponsDb: PropertyCouponWithDetailsData[];
  createCouponDb: CouponData;
  updateCouponDb: CouponData;
  deleteCouponDb: void;
  addPropertyCouponDb: PropertyCouponData;
  updatePropertyCouponDb: PropertyCouponData;
  removePropertyCouponDb: void;
  calculateCouponDiscountDb: CouponCalculationResult;
  getAllCouponsDb: CouponData[];
  getUserCouponsDb: CouponData[];
}
