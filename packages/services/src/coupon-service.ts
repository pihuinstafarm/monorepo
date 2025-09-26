import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, and, desc, asc, sql } from "@repo/db/drizzle-orm";
import type { UserRole } from "@repo/jarvis-types";

/**
 * Input types for coupon operations
 */
export interface CreateCouponInput {
  name: string;
  code: string;
  discountPercentage?: number;
  flatDiscount?: number;
  minBookingAmount: number;
  maxDiscountAmount: number;
  applicableDays?: string[];
  isActive: boolean;
  maxUses: number;
}

export interface UpdateCouponInput extends Partial<CreateCouponInput> {}

export interface CreatePropertyCouponInput {
  allowed: boolean;
}

export interface UpdatePropertyCouponInput extends Partial<CreatePropertyCouponInput> {}

/**
 * Data types for coupons
 */
export interface CouponData {
  id: string;
  name: string;
  code: string;
  discountPercentage: string | null;
  flatDiscount: number | null;
  minBookingAmount: number;
  maxDiscountAmount: number;
  applicableDays: string[] | null;
  isActive: boolean;
  maxUses: number;
  usedCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface PropertyCouponData {
  propertyId: string;
  couponId: string;
  allowed: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface PropertyCouponWithDetailsData {
  propertyId: string;
  couponId: string;
  allowed: boolean;
  coupon: CouponData;
}

export interface CouponCalculationResult {
  discountAmount: number;
  discountPercentage: number;
  appliedCoupon: CouponData | null;
}

/**
 * Coupon Service - Handles all coupon related operations
 */
export class CouponService {
  /**
   * Get all coupons for a property
   */
  static async getPropertyCoupons(propertyId: string): Promise<PropertyCouponWithDetailsData[]> {
    try {
      // Get property coupons with their associated coupon details
      const propertyCoupons = await db
        .select({
          propertyId: s.propertyCoupons.propertyId,
          couponId: s.propertyCoupons.couponId,
          allowed: s.propertyCoupons.allowed,
          coupon: {
            id: s.coupons.id,
            name: s.coupons.name,
            code: s.coupons.code,
            discountPercentage: s.coupons.discountPercentage,
            flatDiscount: s.coupons.flatDiscount,
            minBookingAmount: s.coupons.minBookingAmount,
            maxDiscountAmount: s.coupons.maxDiscountAmount,
            applicableDays: s.coupons.applicableDays,
            isActive: s.coupons.isActive,
            maxUses: s.coupons.maxUses,
            usedCount: s.coupons.usedCount,
            createdAt: s.coupons.createdAt,
            updatedAt: s.coupons.updatedAt,
            createdBy: s.coupons.createdBy,
            updatedBy: s.coupons.updatedBy,
            adminCreatedBy: s.coupons.adminCreatedBy,
            adminUpdatedBy: s.coupons.adminUpdatedBy,
          },
        })
        .from(s.propertyCoupons)
        .innerJoin(s.coupons, eq(s.propertyCoupons.couponId, s.coupons.id))
        .where(eq(s.propertyCoupons.propertyId, propertyId))
        .orderBy(asc(s.coupons.name));

      return propertyCoupons.map(pc => ({
        ...pc,
        coupon: {
          ...pc.coupon,
          isActive: pc.coupon.isActive ?? true,
        }
      }));
    } catch (error) {
      console.error("Error getting property coupons:", error);
      throw new Error("Failed to get property coupons");
    }
  }

  /**
   * Create a new coupon
   */
  static async createCoupon(input: CreateCouponInput, userId: string): Promise<CouponData> {
    try {
      // Validate input
      const validatedInput = this.validateCouponData(input);

      // Check if coupon code already exists
      const [existingCoupon] = await db
        .select({ id: s.coupons.id })
        .from(s.coupons)
        .where(eq(s.coupons.code, validatedInput.code))
        .limit(1);

      if (existingCoupon) {
        throw new Error("Coupon code already exists");
      }

      // Create coupon
      const [coupon] = await db.insert(s.coupons).values({
        name: validatedInput.name.trim(),
        code: validatedInput.code.trim().toUpperCase(),
        discountPercentage: validatedInput.discountPercentage ? validatedInput.discountPercentage.toString() : null,
        flatDiscount: validatedInput.flatDiscount || null,
        minBookingAmount: validatedInput.minBookingAmount,
        maxDiscountAmount: validatedInput.maxDiscountAmount,
        applicableDays: validatedInput.applicableDays || null,
        isActive: validatedInput.isActive,
        maxUses: validatedInput.maxUses,
        usedCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId,
        adminCreatedBy: userId,
        adminUpdatedBy: userId,
      }).returning();

      if (!coupon) {
        throw new Error("Failed to create coupon");
      }

      return {
        id: coupon.id,
        name: coupon.name,
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        flatDiscount: coupon.flatDiscount,
        minBookingAmount: coupon.minBookingAmount,
        maxDiscountAmount: coupon.maxDiscountAmount,
        applicableDays: coupon.applicableDays,
        isActive: coupon.isActive ?? true,
        maxUses: coupon.maxUses,
        usedCount: coupon.usedCount,
        createdAt: coupon.createdAt,
        updatedAt: coupon.updatedAt,
        createdBy: coupon.createdBy,
        updatedBy: coupon.updatedBy,
        adminCreatedBy: coupon.adminCreatedBy,
        adminUpdatedBy: coupon.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error creating coupon:", error);
      throw new Error("Failed to create coupon");
    }
  }

  /**
   * Update an existing coupon
   */
  static async updateCoupon(id: string, input: UpdateCouponInput, userId: string): Promise<CouponData> {
    try {
      // Check if coupon exists
      const [existingCoupon] = await db
        .select()
        .from(s.coupons)
        .where(eq(s.coupons.id, id))
        .limit(1);

      if (!existingCoupon) {
        throw new Error("Coupon not found");
      }

      // Validate input
      const validatedInput = this.validateCouponData({ 
        ...existingCoupon, 
        discountPercentage: existingCoupon.discountPercentage ? parseFloat(existingCoupon.discountPercentage) : undefined,
        flatDiscount: existingCoupon.flatDiscount ?? undefined,
        isActive: existingCoupon.isActive ?? true,
        applicableDays: existingCoupon.applicableDays ?? undefined,
        ...input 
      });

      // Check if code is being changed and if it already exists
      if (input.code && input.code !== existingCoupon.code) {
        const [codeExists] = await db
          .select({ id: s.coupons.id })
          .from(s.coupons)
          .where(eq(s.coupons.code, validatedInput.code))
          .limit(1);

        if (codeExists) {
          throw new Error("Coupon code already exists");
        }
      }

      // Update coupon
      const updateData: any = {};
      if (input.name !== undefined) updateData.name = validatedInput.name.trim();
      if (input.code !== undefined) updateData.code = validatedInput.code.trim().toUpperCase();
      if (input.discountPercentage !== undefined) updateData.discountPercentage = validatedInput.discountPercentage ? validatedInput.discountPercentage.toString() : null;
      if (input.flatDiscount !== undefined) updateData.flatDiscount = validatedInput.flatDiscount || null;
      if (input.minBookingAmount !== undefined) updateData.minBookingAmount = validatedInput.minBookingAmount;
      if (input.maxDiscountAmount !== undefined) updateData.maxDiscountAmount = validatedInput.maxDiscountAmount;
      if (input.applicableDays !== undefined) updateData.applicableDays = validatedInput.applicableDays || null;
      if (input.isActive !== undefined) updateData.isActive = validatedInput.isActive;
      if (input.maxUses !== undefined) updateData.maxUses = validatedInput.maxUses;
      updateData.updatedBy = userId;
      updateData.adminUpdatedBy = userId;

      const [updatedCoupon] = await db.update(s.coupons).set(updateData).where(eq(s.coupons.id, id)).returning();

      if (!updatedCoupon) {
        throw new Error("Failed to update coupon");
      }

      return {
        id: updatedCoupon.id,
        name: updatedCoupon.name,
        code: updatedCoupon.code,
        discountPercentage: updatedCoupon.discountPercentage,
        flatDiscount: updatedCoupon.flatDiscount,
        minBookingAmount: updatedCoupon.minBookingAmount,
        maxDiscountAmount: updatedCoupon.maxDiscountAmount,
        applicableDays: updatedCoupon.applicableDays,
        isActive: updatedCoupon.isActive ?? true,
        maxUses: updatedCoupon.maxUses,
        usedCount: updatedCoupon.usedCount,
        createdAt: updatedCoupon.createdAt,
        updatedAt: updatedCoupon.updatedAt,
        createdBy: updatedCoupon.createdBy,
        updatedBy: updatedCoupon.updatedBy,
        adminCreatedBy: updatedCoupon.adminCreatedBy,
        adminUpdatedBy: updatedCoupon.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating coupon:", error);
      throw new Error("Failed to update coupon");
    }
  }

  /**
   * Delete a coupon
   */
  static async deleteCoupon(id: string, userId: string): Promise<void> {
    try {
      // Check if coupon exists
      const [existingCoupon] = await db
        .select({ id: s.coupons.id })
        .from(s.coupons)
        .where(eq(s.coupons.id, id))
        .limit(1);

      if (!existingCoupon) {
        throw new Error("Coupon not found");
      }

      // Delete property coupon associations first
      await db.delete(s.propertyCoupons).where(eq(s.propertyCoupons.couponId, id));

      // Delete the coupon
      await db.delete(s.coupons).where(eq(s.coupons.id, id));
    } catch (error) {
      console.error("Error deleting coupon:", error);
      throw new Error("Failed to delete coupon");
    }
  }

  /**
   * Add a coupon to a property
   */
  static async addPropertyCoupon(
    propertyId: string,
    couponId: string,
    input: CreatePropertyCouponInput,
    userId: string
  ): Promise<PropertyCouponData> {
    try {
      // Check if property exists
      const [property] = await db
        .select({ id: s.properties.id })
        .from(s.properties)
        .where(eq(s.properties.id, propertyId))
        .limit(1);

      if (!property) {
        throw new Error("Property not found");
      }

      // Check if coupon exists
      const [coupon] = await db
        .select({ id: s.coupons.id })
        .from(s.coupons)
        .where(eq(s.coupons.id, couponId))
        .limit(1);

      if (!coupon) {
        throw new Error("Coupon not found");
      }

      // Check if property coupon association already exists
      const [existingPropertyCoupon] = await db
        .select({ propertyId: s.propertyCoupons.propertyId })
        .from(s.propertyCoupons)
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.couponId, couponId)
          )
        )
        .limit(1);

      if (existingPropertyCoupon) {
        throw new Error("Coupon is already associated with this property");
      }

      // Create property coupon association
      const [propertyCoupon] = await db.insert(s.propertyCoupons).values({
        propertyId,
        couponId,
        allowed: input.allowed,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId,
      }).returning();

      if (!propertyCoupon) {
        throw new Error("Failed to add coupon to property");
      }

      return {
        propertyId: propertyCoupon.propertyId,
        couponId: propertyCoupon.couponId,
        allowed: propertyCoupon.allowed,
        createdAt: propertyCoupon.createdAt,
        updatedAt: propertyCoupon.updatedAt,
        createdBy: propertyCoupon.createdBy,
        updatedBy: propertyCoupon.updatedBy,
        adminCreatedBy: propertyCoupon.adminCreatedBy,
        adminUpdatedBy: propertyCoupon.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error adding property coupon:", error);
      throw new Error("Failed to add coupon to property");
    }
  }

  /**
   * Update property coupon association
   */
  static async updatePropertyCoupon(
    propertyId: string,
    couponId: string,
    input: UpdatePropertyCouponInput,
    userId: string
  ): Promise<PropertyCouponData> {
    try {
      // Check if property coupon association exists
      const [existingPropertyCoupon] = await db
        .select()
        .from(s.propertyCoupons)
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.couponId, couponId)
          )
        )
        .limit(1);

      if (!existingPropertyCoupon) {
        throw new Error("Property coupon association not found");
      }

      // Update property coupon association
      const updateData: any = {};
      if (input.allowed !== undefined) updateData.allowed = input.allowed;
      updateData.updatedBy = userId;

      const [updatedPropertyCoupon] = await db
        .update(s.propertyCoupons)
        .set(updateData)
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.couponId, couponId)
          )
        )
        .returning();

      if (!updatedPropertyCoupon) {
        throw new Error("Failed to update property coupon");
      }

      return {
        propertyId: updatedPropertyCoupon.propertyId,
        couponId: updatedPropertyCoupon.couponId,
        allowed: updatedPropertyCoupon.allowed,
        createdAt: updatedPropertyCoupon.createdAt,
        updatedAt: updatedPropertyCoupon.updatedAt,
        createdBy: updatedPropertyCoupon.createdBy,
        updatedBy: updatedPropertyCoupon.updatedBy,
        adminCreatedBy: updatedPropertyCoupon.adminCreatedBy,
        adminUpdatedBy: updatedPropertyCoupon.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating property coupon:", error);
      throw new Error("Failed to update property coupon");
    }
  }

  /**
   * Remove a coupon from a property
   */
  static async removePropertyCoupon(propertyId: string, couponId: string, userId: string): Promise<void> {
    try {
      // Check if property coupon association exists
      const [existingPropertyCoupon] = await db
        .select({ propertyId: s.propertyCoupons.propertyId })
        .from(s.propertyCoupons)
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.couponId, couponId)
          )
        )
        .limit(1);

      if (!existingPropertyCoupon) {
        throw new Error("Property coupon association not found");
      }

      // Delete property coupon association
      await db
        .delete(s.propertyCoupons)
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.propertyCoupons.couponId, couponId)
          )
        );
    } catch (error) {
      console.error("Error removing property coupon:", error);
      throw new Error("Failed to remove coupon from property");
    }
  }

  /**
   * Calculate coupon discount for a booking
   */
  static async calculateCouponDiscount(
    propertyId: string,
    couponCode: string,
    bookingAmount: number,
    bookingDays: number
  ): Promise<CouponCalculationResult> {
    try {
      // Get property coupon with coupon details
      const [propertyCoupon] = await db
        .select({
          propertyId: s.propertyCoupons.propertyId,
          couponId: s.propertyCoupons.couponId,
          allowed: s.propertyCoupons.allowed,
          coupon: {
            id: s.coupons.id,
            name: s.coupons.name,
            code: s.coupons.code,
            discountPercentage: s.coupons.discountPercentage,
            flatDiscount: s.coupons.flatDiscount,
            minBookingAmount: s.coupons.minBookingAmount,
            maxDiscountAmount: s.coupons.maxDiscountAmount,
            applicableDays: s.coupons.applicableDays,
            isActive: s.coupons.isActive,
            maxUses: s.coupons.maxUses,
            usedCount: s.coupons.usedCount,
            createdAt: s.coupons.createdAt,
            updatedAt: s.coupons.updatedAt,
            createdBy: s.coupons.createdBy,
            updatedBy: s.coupons.updatedBy,
            adminCreatedBy: s.coupons.adminCreatedBy,
            adminUpdatedBy: s.coupons.adminUpdatedBy,
          },
        })
        .from(s.propertyCoupons)
        .innerJoin(s.coupons, eq(s.propertyCoupons.couponId, s.coupons.id))
        .where(
          and(
            eq(s.propertyCoupons.propertyId, propertyId),
            eq(s.coupons.code, couponCode.toUpperCase()),
            eq(s.propertyCoupons.allowed, true),
            eq(s.coupons.isActive, true)
          )
        )
        .limit(1);

      if (!propertyCoupon) {
        return {
          discountAmount: 0,
          discountPercentage: 0,
          appliedCoupon: null,
        };
      }

      const coupon = propertyCoupon.coupon;

      // Check if coupon usage limit exceeded
      if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
        return {
          discountAmount: 0,
          discountPercentage: 0,
          appliedCoupon: null,
        };
      }

      // Check minimum booking amount
      if (bookingAmount < coupon.minBookingAmount) {
        return {
          discountAmount: 0,
          discountPercentage: 0,
          appliedCoupon: null,
        };
      }

      // Calculate discount
      let discountAmount = 0;
      let discountPercentage = 0;

      if (coupon.discountPercentage) {
        discountPercentage = parseFloat(coupon.discountPercentage);
        discountAmount = (bookingAmount * discountPercentage) / 100;
      } else if (coupon.flatDiscount) {
        discountAmount = coupon.flatDiscount;
        discountPercentage = (discountAmount / bookingAmount) * 100;
      }

      // Apply maximum discount limit
      if (discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount;
        discountPercentage = (discountAmount / bookingAmount) * 100;
      }

      return {
        discountAmount,
        discountPercentage,
        appliedCoupon: {
          ...coupon,
          isActive: coupon.isActive ?? true,
        },
      };
    } catch (error) {
      console.error("Error calculating coupon discount:", error);
      throw new Error("Failed to calculate coupon discount");
    }
  }

  /**
   * Check if user has access to coupon operations for a property
   */
  static async hasCouponAccess(propertyId: string, userId: string): Promise<boolean> {
    try {
      // Check if user is owner, manager, or caretaker of the property
      const [ownerCheck] = await db
        .select({ id: s.ownersOnProperties.ownerId })
        .from(s.ownersOnProperties)
        .where(
          and(
            eq(s.ownersOnProperties.propertyId, propertyId),
            eq(s.ownersOnProperties.ownerId, userId)
          )
        )
        .limit(1);

      if (ownerCheck) return true;

      const [managerCheck] = await db
        .select({ id: s.managersOnProperties.managerId })
        .from(s.managersOnProperties)
        .where(
          and(
            eq(s.managersOnProperties.propertyId, propertyId),
            eq(s.managersOnProperties.managerId, userId)
          )
        )
        .limit(1);

      if (managerCheck) return true;

      const [caretakerCheck] = await db
        .select({ id: s.caretakersOnProperties.caretakerId })
        .from(s.caretakersOnProperties)
        .where(
          and(
            eq(s.caretakersOnProperties.propertyId, propertyId),
            eq(s.caretakersOnProperties.caretakerId, userId)
          )
        )
        .limit(1);

      return !!caretakerCheck;
    } catch (error) {
      console.error("Error checking coupon access:", error);
      return false;
    }
  }

  /**
   * Get all available coupons (for admin use)
   */
  static async getAllCoupons(): Promise<CouponData[]> {
    try {
      const coupons = await db
        .select({
          id: s.coupons.id,
          name: s.coupons.name,
          code: s.coupons.code,
          discountPercentage: s.coupons.discountPercentage,
          flatDiscount: s.coupons.flatDiscount,
          minBookingAmount: s.coupons.minBookingAmount,
          maxDiscountAmount: s.coupons.maxDiscountAmount,
          applicableDays: s.coupons.applicableDays,
          isActive: s.coupons.isActive,
          maxUses: s.coupons.maxUses,
          usedCount: s.coupons.usedCount,
          createdAt: s.coupons.createdAt,
          updatedAt: s.coupons.updatedAt,
          createdBy: s.coupons.createdBy,
          updatedBy: s.coupons.updatedBy,
          adminCreatedBy: s.coupons.adminCreatedBy,
          adminUpdatedBy: s.coupons.adminUpdatedBy,
        })
        .from(s.coupons)
        .orderBy(desc(s.coupons.createdAt));

      return coupons.map(coupon => ({
        ...coupon,
        isActive: coupon.isActive ?? true,
      }));
    } catch (error) {
      console.error("Error getting all coupons:", error);
      throw new Error("Failed to get all coupons");
    }
  }

  /**
   * Get all coupons for a specific user
   */
  static async getUserCoupons(userId: string): Promise<CouponData[]> {
    try {
      const coupons = await db
        .select({
          id: s.coupons.id,
          name: s.coupons.name,
          code: s.coupons.code,
          discountPercentage: s.coupons.discountPercentage,
          flatDiscount: s.coupons.flatDiscount,
          minBookingAmount: s.coupons.minBookingAmount,
          maxDiscountAmount: s.coupons.maxDiscountAmount,
          applicableDays: s.coupons.applicableDays,
          isActive: s.coupons.isActive,
          maxUses: s.coupons.maxUses,
          usedCount: s.coupons.usedCount,
          createdAt: s.coupons.createdAt,
          updatedAt: s.coupons.updatedAt,
          createdBy: s.coupons.createdBy,
          updatedBy: s.coupons.updatedBy,
          adminCreatedBy: s.coupons.adminCreatedBy,
          adminUpdatedBy: s.coupons.adminUpdatedBy,
        })
        .from(s.coupons)
        .where(eq(s.coupons.createdBy, userId))
        .orderBy(desc(s.coupons.createdAt));

      return coupons.map(coupon => ({
        ...coupon,
        isActive: coupon.isActive ?? true,
      }));
    } catch (error) {
      console.error("Error getting user coupons:", error);
      throw new Error("Failed to get user coupons");
    }
  }

  /**
   * Validate coupon data
   */
  static validateCouponData(data: CreateCouponInput): CreateCouponInput {
    const validated = { ...data };

    // Validate name
    if (!validated.name || !validated.name.trim()) {
      throw new Error("Coupon name is required");
    }
    validated.name = validated.name.trim();

    // Validate code
    if (!validated.code || !validated.code.trim()) {
      throw new Error("Coupon code is required");
    }
    validated.code = validated.code.trim().toUpperCase();

    // Validate discount values
    if (!validated.discountPercentage && !validated.flatDiscount) {
      throw new Error("Either discount percentage or flat discount must be provided");
    }

    if (validated.discountPercentage && validated.flatDiscount) {
      throw new Error("Cannot provide both discount percentage and flat discount");
    }

    if (validated.discountPercentage && (validated.discountPercentage <= 0 || validated.discountPercentage > 100)) {
      throw new Error("Discount percentage must be between 1 and 100");
    }

    if (validated.flatDiscount && validated.flatDiscount <= 0) {
      throw new Error("Flat discount must be greater than 0");
    }

    // Validate amounts
    if (validated.minBookingAmount < 0) {
      throw new Error("Minimum booking amount must be non-negative");
    }

    if (validated.maxDiscountAmount < 0) {
      throw new Error("Maximum discount amount must be non-negative");
    }

    // Validate max uses
    if (validated.maxUses < 0) {
      throw new Error("Maximum uses must be non-negative");
    }

    return validated;
  }
} 