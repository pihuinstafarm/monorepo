import { api } from "./api";
import {
  CouponData,
  PropertyCouponData,
  PropertyCouponWithDetailsData,
  CouponCalculationResult,
  CouponApiRequestBody,
  CouponApiResponseBody,
} from "@/types";

export class CouponController {
  /**
   * Get all coupons for a property
   */
  async getPropertyCouponsDb(propertyId: string): Promise<PropertyCouponWithDetailsData[]> {
    const data: CouponApiRequestBody["getPropertyCouponsDb"] = { propertyId };

    const res = await api.post<CouponApiResponseBody["getPropertyCouponsDb"]>(
      "/getPropertyCouponsDb",
      data
    );
    return res.data;
  }

  /**
   * Create a new coupon
   */
  async createCouponDb(
    name: string,
    code: string,
    discountPercentage?: number,
    flatDiscount?: number,
    minBookingAmount?: number,
    maxDiscountAmount?: number,
    applicableDays?: string[],
    isActive?: boolean,
    maxUses?: number
  ): Promise<CouponData> {
    const data: CouponApiRequestBody["createCouponDb"] = {
      name,
      code,
      discountPercentage,
      flatDiscount,
      minBookingAmount,
      maxDiscountAmount,
      applicableDays,
      isActive,
      maxUses,
    };

    const res = await api.post<CouponApiResponseBody["createCouponDb"]>(
      "/createCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Update an existing coupon
   */
  async updateCouponDb(
    id: string,
    name?: string,
    code?: string,
    discountPercentage?: number,
    flatDiscount?: number,
    minBookingAmount?: number,
    maxDiscountAmount?: number,
    applicableDays?: string[],
    isActive?: boolean,
    maxUses?: number
  ): Promise<CouponData> {
    const data: CouponApiRequestBody["updateCouponDb"] = {
      id,
      name,
      code,
      discountPercentage,
      flatDiscount,
      minBookingAmount,
      maxDiscountAmount,
      applicableDays,
      isActive,
      maxUses,
    };

    const res = await api.post<CouponApiResponseBody["updateCouponDb"]>(
      "/updateCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Delete a coupon
   */
  async deleteCouponDb(id: string): Promise<void> {
    const data: CouponApiRequestBody["deleteCouponDb"] = { id };

    const res = await api.post<CouponApiResponseBody["deleteCouponDb"]>(
      "/deleteCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Add a coupon to a property
   */
  async addPropertyCouponDb(
    propertyId: string,
    couponId: string,
    allowed?: boolean
  ): Promise<PropertyCouponData> {
    const data: CouponApiRequestBody["addPropertyCouponDb"] = {
      propertyId,
      couponId,
      allowed,
    };

    const res = await api.post<CouponApiResponseBody["addPropertyCouponDb"]>(
      "/addPropertyCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Update property coupon association
   */
  async updatePropertyCouponDb(
    propertyId: string,
    couponId: string,
    allowed: boolean
  ): Promise<PropertyCouponData> {
    const data: CouponApiRequestBody["updatePropertyCouponDb"] = {
      propertyId,
      couponId,
      allowed,
    };

    const res = await api.post<CouponApiResponseBody["updatePropertyCouponDb"]>(
      "/updatePropertyCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Remove a coupon from a property
   */
  async removePropertyCouponDb(
    propertyId: string,
    couponId: string
  ): Promise<void> {
    const data: CouponApiRequestBody["removePropertyCouponDb"] = {
      propertyId,
      couponId,
    };

    const res = await api.post<CouponApiResponseBody["removePropertyCouponDb"]>(
      "/removePropertyCouponDb",
      data
    );
    return res.data;
  }

  /**
   * Calculate coupon discount for a booking
   */
  async calculateCouponDiscountDb(
    propertyId: string,
    couponCode: string,
    bookingAmount: number,
    bookingDays: number
  ): Promise<CouponCalculationResult> {
    const data: CouponApiRequestBody["calculateCouponDiscountDb"] = {
      propertyId,
      couponCode,
      bookingAmount,
      bookingDays,
    };

    const res = await api.post<CouponApiResponseBody["calculateCouponDiscountDb"]>(
      "/calculateCouponDiscountDb",
      data
    );
    return res.data;
  }

  /**
   * Get all available coupons (for admin use)
   */
  async getAllCouponsDb(): Promise<CouponData[]> {
    const data: CouponApiRequestBody["getAllCouponsDb"] = {};

    const res = await api.post<CouponApiResponseBody["getAllCouponsDb"]>(
      "/getAllCouponsDb",
      data
    );
    return res.data;
  }

  /**
   * Get user coupons
   */
  async getUserCouponsDb(userId: string): Promise<CouponData[]> {
    const data: CouponApiRequestBody["getUserCouponsDb"] = { userId };

    const res = await api.post<CouponApiResponseBody["getUserCouponsDb"]>(
      "/getUserCouponsDb",
      data
    );
    return res.data;
  }
}
