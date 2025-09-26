// BUILD ERROR
import type {
  CouponData,
  PropertyCouponData,
  PropertyCouponWithDetailsData,
  CouponCalculationResult,
} from "@repo/services/coupon-service";

import { CouponService } from "@repo/services/coupon-service";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";

export class CouponController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * Get all coupons for a property
   */
  async getPropertyCouponsDb(propertyId: string): Promise<PropertyCouponWithDetailsData[]> {
    try {
      // Check if user has access to the property
      const hasAccess = await CouponService.hasCouponAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property coupons");
      }

      const coupons = await CouponService.getPropertyCoupons(propertyId);
      return coupons;
    } catch (error) {
      console.error("Error getting property coupons:", error);
      throw error;
    }
  }

  /**
   * Create a new coupon
   */
  async createCouponDb(
    name: string,
    code: string,
    discountPercentage?: number,
    flatDiscount?: number,
    minBookingAmount: number = 0,
    maxDiscountAmount: number = 0,
    applicableDays?: string[],
    isActive: boolean = true,
    maxUses: number = 1
  ): Promise<CouponData> {
    try {
      console.log("controller me enter hua");
      const coupon = await CouponService.createCoupon(
        {
          name,
          code,
          discountPercentage,
          flatDiscount,
          minBookingAmount,
          maxDiscountAmount,
          applicableDays,
          isActive,
          maxUses,
        },
        this.userId
      );
      return coupon;
    } catch (error) {
      console.error("Error creating coupon:", error);
      throw error;
    }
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
    try {
      const updatedCoupon = await CouponService.updateCoupon(
        id,
        {
          name,
          code,
          discountPercentage,
          flatDiscount,
          minBookingAmount,
          maxDiscountAmount,
          applicableDays,
          isActive,
          maxUses,
        },
        this.userId
      );
      return updatedCoupon;
    } catch (error) {
      console.error("Error updating coupon:", error);
      throw error;
    }
  }

  /**
   * Delete a coupon
   */
  async deleteCouponDb(id: string): Promise<void> {
    try {
      await CouponService.deleteCoupon(id, this.userId);
    } catch (error) {
      console.error("Error deleting coupon:", error);
      throw error;
    }
  }

  /**
   * Add a coupon to a property
   */
  async addPropertyCouponDb(
    propertyId: string,
    couponId: string,
    allowed: boolean = true
  ): Promise<PropertyCouponData> {
    try {
      // Check if user has access to the property
      const hasAccess = await CouponService.hasCouponAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property coupons");
      }

      const propertyCoupon = await CouponService.addPropertyCoupon(
        propertyId,
        couponId,
        { allowed },
        this.userId
      );
      return propertyCoupon;
    } catch (error) {
      console.error("Error adding property coupon:", error);
      throw error;
    }
  }

  /**
   * Update property coupon association
   */
  async updatePropertyCouponDb(
    propertyId: string,
    couponId: string,
    allowed: boolean
  ): Promise<PropertyCouponData> {
    try {
      // Check if user has access to the property
      const hasAccess = await CouponService.hasCouponAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property coupons");
      }

      const updatedPropertyCoupon = await CouponService.updatePropertyCoupon(
        propertyId,
        couponId,
        { allowed },
        this.userId
      );
      return updatedPropertyCoupon;
    } catch (error) {
      console.error("Error updating property coupon:", error);
      throw error;
    }
  }

  /**
   * Remove a coupon from a property
   */
  async removePropertyCouponDb(
    propertyId: string,
    couponId: string
  ): Promise<void> {
    try {
      // Check if user has access to the property
      const hasAccess = await CouponService.hasCouponAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property coupons");
      }

      await CouponService.removePropertyCoupon(propertyId, couponId, this.userId);
    } catch (error) {
      console.error("Error removing property coupon:", error);
      throw error;
    }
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
    try {
      // Check if user has access to the property
      const hasAccess = await CouponService.hasCouponAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property coupons");
      }

      const calculation = await CouponService.calculateCouponDiscount(
        propertyId,
        couponCode,
        bookingAmount,
        bookingDays
      );
      return calculation;
    } catch (error) {
      console.error("Error calculating coupon discount:", error);
      throw error;
    }
  }

  /**
   * Get all available coupons (for admin use)
   */
  async getAllCouponsDb(): Promise<CouponData[]> {
    try {
      const coupons = await CouponService.getAllCoupons();
      return coupons;
    } catch (error) {
      console.error("Error getting all coupons:", error);
      throw error;
    }
  }

  /**
   * Get user coupons
   */
  async getUserCouponsDb(userId: string): Promise<CouponData[]> {
    try {
      const coupons = await CouponService.getUserCoupons(userId);
      return coupons;
    } catch (error) {
      console.error("Error getting user coupons:", error);
      throw error;
    }
  }
}
