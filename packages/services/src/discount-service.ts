import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, and, desc, asc, sql, like } from "@repo/db/drizzle-orm";
import type { UserRole } from "@repo/jarvis-types";

/**
 * Input types for discount plan operations
 */
export interface CreateDiscountPlanInput {
  name: string;
  isActive: boolean;
}

export interface UpdateDiscountPlanInput extends Partial<CreateDiscountPlanInput> {}

export interface CreateDiscountPlanValueInput {
  minDays: number;
  discountPercentage?: number;
  flatDiscount?: number;
}

export interface UpdateDiscountPlanValueInput extends Partial<CreateDiscountPlanValueInput> {}

/**
 * Data types for discount plans
 */
export interface DiscountPlanData {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface DiscountPlanValueData {
  id: string;
  discountPlanId: string;
  minDays: number;
  discountPercentage: string | null;
  flatDiscount: number | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface PropertyDiscountPlanData {
  propertyId: string;
  discountPlanId: string;
  discountPlan: DiscountPlanData;
  values: DiscountPlanValueData[];
}

export interface DiscountCalculationResult {
  discountAmount: number;
  discountPercentage: number;
  appliedPlan: DiscountPlanData | null;
  appliedValue: DiscountPlanValueData | null;
}

/**
 * Discount Service - Handles all discount plan related operations
 */
export class DiscountService {
  /**
   * Get all discount plans for a property
   */
  static async getPropertyDiscountPlans(propertyId: string): Promise<PropertyDiscountPlanData[]> {
    try {
      // Get property discount plans with their associated discount plans
      const propertyDiscountPlans = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
          discountPlanId: s.propertyDiscountPlans.discountPlanId,
          discountPlan: {
            id: s.discountPlans.id,
            name: s.discountPlans.name,
            isActive: s.discountPlans.isActive,
            createdAt: s.discountPlans.createdAt,
            updatedAt: s.discountPlans.updatedAt,
            createdBy: s.discountPlans.createdBy,
            updatedBy: s.discountPlans.updatedBy,
            adminCreatedBy: s.discountPlans.adminCreatedBy,
            adminUpdatedBy: s.discountPlans.adminUpdatedBy,
          },
        })
        .from(s.propertyDiscountPlans)
        .innerJoin(s.discountPlans, eq(s.propertyDiscountPlans.discountPlanId, s.discountPlans.id))
        .where(eq(s.propertyDiscountPlans.propertyId, propertyId));

      // Get discount plan values for each plan
      const result: PropertyDiscountPlanData[] = [];
      
      for (const pdp of propertyDiscountPlans) {
        const values = await db
          .select({
            id: s.discountPlansValues.id,
            discountPlanId: s.discountPlansValues.discountPlanId,
            minDays: s.discountPlansValues.minDays,
            discountPercentage: s.discountPlansValues.discountPercentage,
            flatDiscount: s.discountPlansValues.flatDiscount,
            createdAt: s.discountPlansValues.createdAt,
            updatedAt: s.discountPlansValues.updatedAt,
            createdBy: s.discountPlansValues.createdBy,
            updatedBy: s.discountPlansValues.updatedBy,
            adminCreatedBy: s.discountPlansValues.adminCreatedBy,
            adminUpdatedBy: s.discountPlansValues.adminUpdatedBy,
          })
          .from(s.discountPlansValues)
          .where(eq(s.discountPlansValues.discountPlanId, pdp.discountPlanId))
          .orderBy(asc(s.discountPlansValues.minDays));

        result.push({
          propertyId: pdp.propertyId,
          discountPlanId: pdp.discountPlanId,
          discountPlan: pdp.discountPlan,
          values,
        });
      }

      return result;
    } catch (error) {
      console.error("Error getting property discount plans:", error);
      throw new Error("Failed to get property discount plans");
    }
  }

  /**
   * Create a new discount plan for a property
   */
  static async createDiscountPlan(
    propertyId: string,
    input: CreateDiscountPlanInput,
    userId: string
  ): Promise<PropertyDiscountPlanData> {
    try {
      // Validate input
      if (!input.name.trim()) {
        throw new Error("Discount plan name is required");
      }

      // Check if property exists
      const [property] = await db
        .select({ id: s.properties.id })
        .from(s.properties)
        .where(eq(s.properties.id, propertyId))
        .limit(1);

      if (!property) {
        throw new Error("Property not found");
      }

      // Create discount plan
      const [discountPlan] = await db.insert(s.discountPlans).values({
        name: input.name.trim(),
        isActive: input.isActive,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId,
        adminCreatedBy: userId,
        adminUpdatedBy: userId,
      }).returning();

      if (!discountPlan) {
        throw new Error("Failed to create discount plan");
      }

      // Link discount plan to property
      await db.insert(s.propertyDiscountPlans).values({
        propertyId,
        discountPlanId: discountPlan.id,
        createdBy: userId,
        updatedBy: userId,
      });

      // Return the created discount plan with empty values array
      return {
        propertyId,
        discountPlanId: discountPlan.id,
        discountPlan: {
          id: discountPlan.id,
          name: discountPlan.name,
          isActive: discountPlan.isActive,
          createdAt: discountPlan.createdAt,
          updatedAt: discountPlan.updatedAt,
          createdBy: discountPlan.createdBy,
          updatedBy: discountPlan.updatedBy,
          adminCreatedBy: discountPlan.adminCreatedBy,
          adminUpdatedBy: discountPlan.adminUpdatedBy,
        },
        values: [],
      };
    } catch (error) {
      console.error("Error creating discount plan:", error);
      throw new Error("Failed to create discount plan");
    }
  }

  /**
   * Update an existing discount plan
   */
  static async updateDiscountPlan(
    id: string,
    input: UpdateDiscountPlanInput,
    userId: string
  ): Promise<PropertyDiscountPlanData> {
    try {
      // Check if discount plan exists
      const [existingPlan] = await db
        .select()
        .from(s.discountPlans)
        .where(eq(s.discountPlans.id, id))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Discount plan not found");
      }

      // Update discount plan
      const updateData = { ...input, updatedBy: userId };
      const [updatedPlan] = await db.update(s.discountPlans).set(updateData).where(eq(s.discountPlans.id, id)).returning();

      if (!updatedPlan) {
        throw new Error("Failed to update discount plan");
      }

      // Get property discount plan data
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
          discountPlanId: s.propertyDiscountPlans.discountPlanId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, id))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      // Get discount plan values
      const values = await db
        .select({
          id: s.discountPlansValues.id,
          discountPlanId: s.discountPlansValues.discountPlanId,
          minDays: s.discountPlansValues.minDays,
          discountPercentage: s.discountPlansValues.discountPercentage,
          flatDiscount: s.discountPlansValues.flatDiscount,
          createdAt: s.discountPlansValues.createdAt,
          updatedAt: s.discountPlansValues.updatedAt,
          createdBy: s.discountPlansValues.createdBy,
          updatedBy: s.discountPlansValues.updatedBy,
          adminCreatedBy: s.discountPlansValues.adminCreatedBy,
          adminUpdatedBy: s.discountPlansValues.adminUpdatedBy,
        })
        .from(s.discountPlansValues)
        .where(eq(s.discountPlansValues.discountPlanId, id))
        .orderBy(asc(s.discountPlansValues.minDays));

      return {
        propertyId: propertyDiscountPlan.propertyId,
        discountPlanId: updatedPlan.id,
        discountPlan: {
          id: updatedPlan.id,
          name: updatedPlan.name,
          isActive: updatedPlan.isActive,
          createdAt: updatedPlan.createdAt,
          updatedAt: updatedPlan.updatedAt,
          createdBy: updatedPlan.createdBy,
          updatedBy: updatedPlan.updatedBy,
          adminCreatedBy: updatedPlan.adminCreatedBy,
          adminUpdatedBy: updatedPlan.adminUpdatedBy,
        },
        values,
      };
    } catch (error) {
      console.error("Error updating discount plan:", error);
      throw new Error("Failed to update discount plan");
    }
  }

  /**
   * Delete a discount plan
   */
  static async deleteDiscountPlan(id: string, userId: string): Promise<void> {
    try {
      // Check if discount plan exists
      const [existingPlan] = await db
        .select({ id: s.discountPlans.id })
        .from(s.discountPlans)
        .where(eq(s.discountPlans.id, id))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Discount plan not found");
      }

      // Delete discount plan values first (cascade should handle this, but being explicit)
      await db.delete(s.discountPlansValues).where(eq(s.discountPlansValues.discountPlanId, id));

      // Delete property discount plan associations
      await db.delete(s.propertyDiscountPlans).where(eq(s.propertyDiscountPlans.discountPlanId, id));

      // Delete the discount plan
      await db.delete(s.discountPlans).where(eq(s.discountPlans.id, id));
    } catch (error) {
      console.error("Error deleting discount plan:", error);
      throw new Error("Failed to delete discount plan");
    }
  }

  /**
   * Add a discount plan value
   */
  static async addDiscountPlanValue(
    discountPlanId: string,
    input: CreateDiscountPlanValueInput,
    userId: string
  ): Promise<DiscountPlanValueData> {
    try {
      // Validate input
      if (input.minDays <= 0) {
        throw new Error("Minimum days must be greater than 0");
      }

      if (!input.discountPercentage && !input.flatDiscount) {
        throw new Error("Either discount percentage or flat discount must be provided");
      }

      if (input.discountPercentage && input.flatDiscount) {
        throw new Error("Cannot provide both discount percentage and flat discount");
      }

      if (input.discountPercentage && (input.discountPercentage <= 0 || input.discountPercentage > 100)) {
        throw new Error("Discount percentage must be between 1 and 100");
      }

      if (input.flatDiscount && input.flatDiscount <= 0) {
        throw new Error("Flat discount must be greater than 0");
      }

      // Check if discount plan exists
      const [existingPlan] = await db
        .select({ id: s.discountPlans.id })
        .from(s.discountPlans)
        .where(eq(s.discountPlans.id, discountPlanId))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Discount plan not found");
      }

      // Check if minDays already exists for this plan
      const [existingValue] = await db
        .select({ id: s.discountPlansValues.id })
        .from(s.discountPlansValues)
        .where(
          and(
            eq(s.discountPlansValues.discountPlanId, discountPlanId),
            eq(s.discountPlansValues.minDays, input.minDays)
          )
        )
        .limit(1);

      if (existingValue) {
        throw new Error("Discount value for this minimum days already exists");
      }

      // Create discount plan value
      const [discountValue] = await db.insert(s.discountPlansValues).values({
        discountPlanId,
        minDays: input.minDays,
        discountPercentage: input.discountPercentage ? input.discountPercentage.toString() : null,
        flatDiscount: input.flatDiscount || null,
        createdBy: userId,
        updatedBy: userId,
      }).returning();

      if (!discountValue) {
        throw new Error("Failed to create discount plan value");
      }

      return {
        id: discountValue.id,
        discountPlanId: discountValue.discountPlanId,
        minDays: discountValue.minDays,
        discountPercentage: discountValue.discountPercentage,
        flatDiscount: discountValue.flatDiscount,
        createdAt: discountValue.createdAt,
        updatedAt: discountValue.updatedAt,
        createdBy: discountValue.createdBy,
        updatedBy: discountValue.updatedBy,
        adminCreatedBy: discountValue.adminCreatedBy,
        adminUpdatedBy: discountValue.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error adding discount plan value:", error);
      throw new Error("Failed to add discount plan value");
    }
  }

  /**
   * Update a discount plan value
   */
  static async updateDiscountPlanValue(
    id: string,
    input: UpdateDiscountPlanValueInput,
    userId: string
  ): Promise<DiscountPlanValueData> {
    try {
      // Check if discount plan value exists
      const [existingValue] = await db
        .select()
        .from(s.discountPlansValues)
        .where(eq(s.discountPlansValues.id, id))
        .limit(1);

      if (!existingValue) {
        throw new Error("Discount plan value not found");
      }

      // Validate input
      if (input.minDays !== undefined && input.minDays <= 0) {
        throw new Error("Minimum days must be greater than 0");
      }

      if (input.discountPercentage !== undefined && (input.discountPercentage <= 0 || input.discountPercentage > 100)) {
        throw new Error("Discount percentage must be between 1 and 100");
      }

      if (input.flatDiscount !== undefined && input.flatDiscount <= 0) {
        throw new Error("Flat discount must be greater than 0");
      }

      // Check if minDays already exists for this plan (excluding current value)
      if (input.minDays !== undefined && input.minDays !== existingValue.minDays) {
        const [conflictingValue] = await db
          .select({ id: s.discountPlansValues.id })
          .from(s.discountPlansValues)
          .where(
            and(
              eq(s.discountPlansValues.discountPlanId, existingValue.discountPlanId),
              eq(s.discountPlansValues.minDays, input.minDays),
              sql`${s.discountPlansValues.id} != ${id}`
            )
          )
          .limit(1);

        if (conflictingValue) {
          throw new Error("Discount value for this minimum days already exists");
        }
      }

      // Update discount plan value
      const updateData: any = {};
      if (input.minDays !== undefined) updateData.minDays = input.minDays;
      if (input.discountPercentage !== undefined) updateData.discountPercentage = input.discountPercentage.toString();
      if (input.flatDiscount !== undefined) updateData.flatDiscount = input.flatDiscount;
      updateData.updatedBy = userId;
      
      const [updatedValue] = await db.update(s.discountPlansValues).set(updateData).where(eq(s.discountPlansValues.id, id)).returning();

      if (!updatedValue) {
        throw new Error("Failed to update discount plan value");
      }

      return {
        id: updatedValue.id,
        discountPlanId: updatedValue.discountPlanId,
        minDays: updatedValue.minDays,
        discountPercentage: updatedValue.discountPercentage,
        flatDiscount: updatedValue.flatDiscount,
        createdAt: updatedValue.createdAt,
        updatedAt: updatedValue.updatedAt,
        createdBy: updatedValue.createdBy,
        updatedBy: updatedValue.updatedBy,
        adminCreatedBy: updatedValue.adminCreatedBy,
        adminUpdatedBy: updatedValue.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating discount plan value:", error);
      throw new Error("Failed to update discount plan value");
    }
  }

  /**
   * Delete a discount plan value
   */
  static async deleteDiscountPlanValue(id: string, userId: string): Promise<void> {
    try {
      // Check if discount plan value exists
      const [existingValue] = await db
        .select({ id: s.discountPlansValues.id })
        .from(s.discountPlansValues)
        .where(eq(s.discountPlansValues.id, id))
        .limit(1);

      if (!existingValue) {
        throw new Error("Discount plan value not found");
      }

      // Delete the discount plan value
      await db.delete(s.discountPlansValues).where(eq(s.discountPlansValues.id, id));
    } catch (error) {
      console.error("Error deleting discount plan value:", error);
      throw new Error("Failed to delete discount plan value");
    }
  }

  /**
   * Calculate discount for a booking based on property's discount plans
   */
  static async calculateDiscount(
    propertyId: string,
    bookingDays: number,
    baseAmount: number
  ): Promise<DiscountCalculationResult> {
    try {
      // Get property's discount plans
      const propertyDiscountPlans = await this.getPropertyDiscountPlans(propertyId);

      if (propertyDiscountPlans.length === 0) {
        return {
          discountAmount: 0,
          discountPercentage: 0,
          appliedPlan: null,
          appliedValue: null,
        };
      }

      let bestDiscount = 0;
      let bestPlan: DiscountPlanData | null = null;
      let bestValue: DiscountPlanValueData | null = null;

      // Find the best applicable discount
      for (const propertyDiscountPlan of propertyDiscountPlans) {
        if (!propertyDiscountPlan.discountPlan.isActive) {
          continue;
        }

        for (const value of propertyDiscountPlan.values) {
          if (bookingDays >= value.minDays) {
            let discountAmount = 0;

            if (value.discountPercentage) {
              discountAmount = (baseAmount * parseFloat(value.discountPercentage)) / 100;
            } else if (value.flatDiscount) {
              discountAmount = value.flatDiscount;
            }

            if (discountAmount > bestDiscount) {
              bestDiscount = discountAmount;
              bestPlan = propertyDiscountPlan.discountPlan;
              bestValue = value;
            }
          }
        }
      }

      const discountPercentage = bestValue?.discountPercentage ? parseFloat(bestValue.discountPercentage) : 0;

      return {
        discountAmount: bestDiscount,
        discountPercentage,
        appliedPlan: bestPlan,
        appliedValue: bestValue,
      };
    } catch (error) {
      console.error("Error calculating discount:", error);
      throw new Error("Failed to calculate discount");
    }
  }

  /**
   * Check if user has access to discount plan operations for a property
   */
  static async hasDiscountPlanAccess(propertyId: string, userId: string): Promise<boolean> {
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
      console.error("Error checking discount plan access:", error);
      return false;
    }
  }

  /**
   * Get all available discount plans (for admin use)
   */
  static async getAllDiscountPlans(): Promise<DiscountPlanData[]> {
    try {
      const discountPlans = await db
        .select({
          id: s.discountPlans.id,
          name: s.discountPlans.name,
          isActive: s.discountPlans.isActive,
          createdAt: s.discountPlans.createdAt,
          updatedAt: s.discountPlans.updatedAt,
          createdBy: s.discountPlans.createdBy,
          updatedBy: s.discountPlans.updatedBy,
          adminCreatedBy: s.discountPlans.adminCreatedBy,
          adminUpdatedBy: s.discountPlans.adminUpdatedBy,
        })
        .from(s.discountPlans)
        .orderBy(desc(s.discountPlans.createdAt));

      return discountPlans;
    } catch (error) {
      console.error("Error getting all discount plans:", error);
      throw new Error("Failed to get all discount plans");
    }
  }

  /**
   * Validate discount plan data
   */
  static validateDiscountPlanData(data: CreateDiscountPlanInput): CreateDiscountPlanInput {
    const validated = { ...data };

    // Validate name
    if (!validated.name || !validated.name.trim()) {
      throw new Error("Discount plan name is required");
    }
    validated.name = validated.name.trim();

    // Validate isActive
    if (typeof validated.isActive !== "boolean") {
      validated.isActive = true;
    }

    return validated;
  }

  /**
   * Validate discount plan value data
   */
  static validateDiscountPlanValueData(data: CreateDiscountPlanValueInput): CreateDiscountPlanValueInput {
    const validated = { ...data };

    // Validate minDays
    if (!validated.minDays || validated.minDays <= 0) {
      throw new Error("Minimum days must be greater than 0");
    }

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

    return validated;
  }

  // Add these methods to the DiscountService class

/**
 * Create a global discount plan (for admin use)
 */
static async createGlobalDiscountPlan(input: CreateDiscountPlanInput, adminId: string): Promise<DiscountPlanData> {
  try {
    // Validate input
    if (!input.name.trim()) {
      throw new Error("Discount plan name is required");
    }

    // Check if discount plan name already exists
    const [existingPlan] = await db
      .select({ id: s.discountPlans.id })
      .from(s.discountPlans)
      .where(eq(s.discountPlans.name, input.name.trim()))
      .limit(1);

    if (existingPlan) {
      throw new Error("Discount plan name already exists");
    }

    // Create discount plan
    const [discountPlan] = await db.insert(s.discountPlans).values({
      name: input.name.trim(),
      isActive: input.isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      adminCreatedBy: adminId,
      adminUpdatedBy: adminId,
    }).returning();

    if (!discountPlan) {
      throw new Error("Failed to create discount plan");
    }

    return {
      id: discountPlan.id,
      name: discountPlan.name,
      isActive: discountPlan.isActive,
      createdAt: discountPlan.createdAt,
      updatedAt: discountPlan.updatedAt,
      createdBy: discountPlan.createdBy,
      updatedBy: discountPlan.updatedBy,
      adminCreatedBy: discountPlan.adminCreatedBy,
      adminUpdatedBy: discountPlan.adminUpdatedBy,
    };
  } catch (error) {
    console.error("Error creating global discount plan:", error);
    throw new Error("Failed to create discount plan");
  }
}

/**
 * Update a global discount plan (for admin use)
 */
static async updateGlobalDiscountPlan(id: string, input: UpdateDiscountPlanInput, adminId: string): Promise<DiscountPlanData> {
  try {
    // Check if discount plan exists
    const [existingPlan] = await db
      .select()
      .from(s.discountPlans)
      .where(eq(s.discountPlans.id, id))
      .limit(1);

    if (!existingPlan) {
      throw new Error("Discount plan not found");
    }

    // Update discount plan
    const updateData: any = {};
    if (input.name !== undefined) updateData.name = input.name.trim();
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    updateData.updatedAt = new Date().toISOString();
    updateData.adminUpdatedBy = adminId;

    const [updatedPlan] = await db.update(s.discountPlans).set(updateData).where(eq(s.discountPlans.id, id)).returning();

    if (!updatedPlan) {
      throw new Error("Failed to update discount plan");
    }

    return {
      id: updatedPlan.id,
      name: updatedPlan.name,
      isActive: updatedPlan.isActive,
      createdAt: updatedPlan.createdAt,
      updatedAt: updatedPlan.updatedAt,
      createdBy: updatedPlan.createdBy,
      updatedBy: updatedPlan.updatedBy,
      adminCreatedBy: updatedPlan.adminCreatedBy,
      adminUpdatedBy: updatedPlan.adminUpdatedBy,
    };
  } catch (error) {
    console.error("Error updating global discount plan:", error);
    throw new Error("Failed to update discount plan");
  }
}

/**
 * Delete a global discount plan (for admin use)
 */
static async deleteGlobalDiscountPlan(id: string, adminId: string): Promise<void> {
  try {
    // Check if discount plan exists
    const [existingPlan] = await db
      .select({ id: s.discountPlans.id })
      .from(s.discountPlans)
      .where(eq(s.discountPlans.id, id))
      .limit(1);

    if (!existingPlan) {
      throw new Error("Discount plan not found");
    }

    // Delete discount plan values first
    await db.delete(s.discountPlansValues).where(eq(s.discountPlansValues.discountPlanId, id));

    // Delete property discount plan associations
    await db.delete(s.propertyDiscountPlans).where(eq(s.propertyDiscountPlans.discountPlanId, id));

    // Delete the discount plan
    await db.delete(s.discountPlans).where(eq(s.discountPlans.id, id));
  } catch (error) {
    console.error("Error deleting global discount plan:", error);
    throw new Error("Failed to delete discount plan");
  }
}

/**
 * Get discount plan values for a specific plan
 */
static async getDiscountPlanValues(discountPlanId: string): Promise<DiscountPlanValueData[]> {
  try {
    const values = await db
      .select({
        id: s.discountPlansValues.id,
        discountPlanId: s.discountPlansValues.discountPlanId,
        minDays: s.discountPlansValues.minDays,
        discountPercentage: s.discountPlansValues.discountPercentage,
        flatDiscount: s.discountPlansValues.flatDiscount,
        createdAt: s.discountPlansValues.createdAt,
        updatedAt: s.discountPlansValues.updatedAt,
        createdBy: s.discountPlansValues.createdBy,
        updatedBy: s.discountPlansValues.updatedBy,
        adminCreatedBy: s.discountPlansValues.adminCreatedBy,
        adminUpdatedBy: s.discountPlansValues.adminUpdatedBy,
      })
      .from(s.discountPlansValues)
      .where(eq(s.discountPlansValues.discountPlanId, discountPlanId))
      .orderBy(asc(s.discountPlansValues.minDays));

    return values;
  } catch (error) {
    console.error("Error getting discount plan values:", error);
    throw new Error("Failed to get discount plan values");
  }
}

/**
 * Add a discount plan value (for admin use)
 */
static async addGlobalDiscountPlanValue(
  discountPlanId: string,
  input: CreateDiscountPlanValueInput,
  adminId: string
): Promise<DiscountPlanValueData> {
  try {
    // Validate input
    if (input.minDays <= 0) {
      throw new Error("Minimum days must be greater than 0");
    }

    if (!input.discountPercentage && !input.flatDiscount) {
      throw new Error("Either discount percentage or flat discount must be provided");
    }

    if (input.discountPercentage && input.flatDiscount) {
      throw new Error("Cannot provide both discount percentage and flat discount");
    }

    if (input.discountPercentage && (input.discountPercentage <= 0 || input.discountPercentage > 100)) {
      throw new Error("Discount percentage must be between 1 and 100");
    }

    if (input.flatDiscount && input.flatDiscount <= 0) {
      throw new Error("Flat discount must be greater than 0");
    }

    // Check if discount plan exists
    const [existingPlan] = await db
      .select({ id: s.discountPlans.id })
      .from(s.discountPlans)
      .where(eq(s.discountPlans.id, discountPlanId))
      .limit(1);

    if (!existingPlan) {
      throw new Error("Discount plan not found");
    }

    // Check if minDays already exists for this plan
    const [existingValue] = await db
      .select({ id: s.discountPlansValues.id })
      .from(s.discountPlansValues)
      .where(
        and(
          eq(s.discountPlansValues.discountPlanId, discountPlanId),
          eq(s.discountPlansValues.minDays, input.minDays)
        )
      )
      .limit(1);

    if (existingValue) {
      throw new Error("Discount value for this minimum days already exists");
    }

    // Create discount plan value
    const [discountValue] = await db.insert(s.discountPlansValues).values({
      discountPlanId,
      minDays: input.minDays,
      discountPercentage: input.discountPercentage ? input.discountPercentage.toString() : null,
      flatDiscount: input.flatDiscount || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      adminCreatedBy: adminId,
      adminUpdatedBy: adminId,
    }).returning();

    if (!discountValue) {
      throw new Error("Failed to create discount plan value");
    }

    return {
      id: discountValue.id,
      discountPlanId: discountValue.discountPlanId,
      minDays: discountValue.minDays,
      discountPercentage: discountValue.discountPercentage,
      flatDiscount: discountValue.flatDiscount,
      createdAt: discountValue.createdAt,
      updatedAt: discountValue.updatedAt,
      createdBy: discountValue.createdBy,
      updatedBy: discountValue.updatedBy,
      adminCreatedBy: discountValue.adminCreatedBy,
      adminUpdatedBy: discountValue.adminUpdatedBy,
    };
  } catch (error) {
    console.error("Error adding global discount plan value:", error);
    throw new Error("Failed to add discount plan value");
  }
}

/**
 * Search discount plans by name
 */
static async searchDiscountPlans(searchValue: string, limit: number = 5): Promise<DiscountPlanData[]> {
  try {
    const discountPlans = await db
      .select({
        id: s.discountPlans.id,
        name: s.discountPlans.name,
        isActive: s.discountPlans.isActive,
        createdAt: s.discountPlans.createdAt,
        updatedAt: s.discountPlans.updatedAt,
        createdBy: s.discountPlans.createdBy,
        updatedBy: s.discountPlans.updatedBy,
        adminCreatedBy: s.discountPlans.adminCreatedBy,
        adminUpdatedBy: s.discountPlans.adminUpdatedBy,
      })
      .from(s.discountPlans)
      .where(
        like(
          sql`LOWER(COALESCE(${s.discountPlans.name}, ''))`,
          `${searchValue.toLowerCase()}%`,
        ),
      )
      .limit(limit)
      .orderBy(desc(s.discountPlans.createdAt));

    return discountPlans;
  } catch (error) {
    console.error("Error searching discount plans:", error);
    throw new Error("Failed to search discount plans");
  }
}
} 