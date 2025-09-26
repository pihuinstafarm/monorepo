import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, and, desc, asc, sql, isNull, like } from "@repo/db/drizzle-orm";
import type { UserRole } from "@repo/jarvis-types";

/**
 * Input types for cancellation plan operations
 */
export interface CreateCancellationPlanInput {
  name: string;
  isActive: boolean;
}

export interface UpdateCancellationPlanInput extends Partial<CreateCancellationPlanInput> { }

export interface CreateCancellationPercentageInput {
  percentage: number;
  days: number;
  lessThan: boolean;
}

export interface UpdateCancellationPercentageInput extends Partial<CreateCancellationPercentageInput> { }

export interface CreatePropertyCancellationPlanInput {
  type: "longterm" | "shortterm";
  policy: string;
}

export interface UpdatePropertyCancellationPlanInput extends Partial<CreatePropertyCancellationPlanInput> { }

/**
 * Data types for cancellation plans
 */
export interface CancellationPlanData {
  id: string;
  name: string;
  isActive: boolean | null;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface CancellationPercentageData {
  id: string;
  cancellationPlanId: string;
  percentage: string;
  days: number;
  lessThan: boolean | null;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface PropertyCancellationPlanData {
  propertyId: string;
  cancellationPlanId: string;
  type: "longterm" | "shortterm" | null;
  policy: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  adminCreatedBy: string | null;
  adminUpdatedBy: string | null;
}

export interface PropertyCancellationPlanWithDetailsData {
  propertyId: string;
  cancellationPlanId: string;
  type: "longterm" | "shortterm" | null;
  policy: string | null;
  cancellationPlan: CancellationPlanData;
  percentages: CancellationPercentageData[];
}

export interface CancellationCalculationResult {
  refundPercentage: number;
  refundAmount: number;
  appliedPlan: CancellationPlanData | null;
  appliedPercentage: CancellationPercentageData | null;
}

/**
 * Cancellation Service - Handles all cancellation plan related operations
 */
export class CancellationService {
  /**
   * Get all cancellation plans for a property
   */
  static async getPropertyCancellationPlans(propertyId: string): Promise<PropertyCancellationPlanWithDetailsData[]> {
    try {
      // Get property cancellation plans with their associated cancellation plans
      const propertyCancellationPlans = await db
        .select({
          propertyId: s.propertyCancellationPlans.propertyId,
          cancellationPlanId: s.propertyCancellationPlans.cancellationPlanId,
          type: s.propertyCancellationPlans.type,
          policy: s.propertyCancellationPlans.policy,
          cancellationPlan: {
            id: s.cancellationPlans.id,
            name: s.cancellationPlans.name,
            isActive: s.cancellationPlans.isActive,
            createdAt: s.cancellationPlans.createdAt,
            updatedAt: s.cancellationPlans.updatedAt,
            adminCreatedBy: s.cancellationPlans.adminCreatedBy,
            adminUpdatedBy: s.cancellationPlans.adminUpdatedBy,
          },
        })
        .from(s.propertyCancellationPlans)
        .innerJoin(s.cancellationPlans, eq(s.propertyCancellationPlans.cancellationPlanId, s.cancellationPlans.id))
        .where(eq(s.propertyCancellationPlans.propertyId, propertyId))
        .orderBy(asc(s.cancellationPlans.name));

      // Get cancellation percentages for each plan
      const result: PropertyCancellationPlanWithDetailsData[] = [];

      for (const pcp of propertyCancellationPlans) {
        const percentages = await db
          .select({
            id: s.cancellationPercentages.id,
            cancellationPlanId: s.cancellationPercentages.cancellationPlanId,
            percentage: s.cancellationPercentages.percentage,
            days: s.cancellationPercentages.days,
            lessThan: s.cancellationPercentages.lessThan,
            createdAt: s.cancellationPercentages.createdAt,
            updatedAt: s.cancellationPercentages.updatedAt,
            adminCreatedBy: s.cancellationPercentages.adminCreatedBy,
            adminUpdatedBy: s.cancellationPercentages.adminUpdatedBy,
          })
          .from(s.cancellationPercentages)
          .where(eq(s.cancellationPercentages.cancellationPlanId, pcp.cancellationPlanId))
          .orderBy(asc(s.cancellationPercentages.days));

        result.push({
          propertyId: pcp.propertyId,
          cancellationPlanId: pcp.cancellationPlanId,
          type: pcp.type,
          policy: pcp.policy,
          cancellationPlan: pcp.cancellationPlan,
          percentages,
        });
      }

      return result;
    } catch (error) {
      console.error("Error getting property cancellation plans:", error);
      throw new Error("Failed to get property cancellation plans");
    }
  }

  /**
   * Create a new cancellation plan
   */
  static async createCancellationPlan(input: CreateCancellationPlanInput, userId: string): Promise<CancellationPlanData> {
    try {
      // Validate input
      if (!input.name.trim()) {
        throw new Error("Cancellation plan name is required");
      }

      // Check if cancellation plan name already exists
      const [existingPlan] = await db
        .select({ id: s.cancellationPlans.id })
        .from(s.cancellationPlans)
        .where(eq(s.cancellationPlans.name, input.name.trim()))
        .limit(1);

      if (existingPlan) {
        throw new Error("Cancellation plan name already exists");
      }

      // Create cancellation plan
      const [cancellationPlan] = await db.insert(s.cancellationPlans).values({
        name: input.name.trim(),
        isActive: input.isActive,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        adminCreatedBy: userId,
        adminUpdatedBy: userId,
      }).returning();

      if (!cancellationPlan) {
        throw new Error("Failed to create cancellation plan");
      }

      return {
        id: cancellationPlan.id,
        name: cancellationPlan.name,
        isActive: cancellationPlan.isActive,
        createdAt: cancellationPlan.createdAt,
        updatedAt: cancellationPlan.updatedAt,
        adminCreatedBy: cancellationPlan.adminCreatedBy,
        adminUpdatedBy: cancellationPlan.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error creating cancellation plan:", error);
      throw new Error("Failed to create cancellation plan");
    }
  }

  /**
   * Update an existing cancellation plan
   */
  static async updateCancellationPlan(id: string, input: UpdateCancellationPlanInput, userId: string): Promise<CancellationPlanData> {
    try {
      // Check if cancellation plan exists
      const [existingPlan] = await db
        .select()
        .from(s.cancellationPlans)
        .where(eq(s.cancellationPlans.id, id))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Cancellation plan not found");
      }

      // Update cancellation plan
      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name.trim();
      if (input.isActive !== undefined) updateData.isActive = input.isActive;
      updateData.adminUpdatedBy = userId;

      const [updatedPlan] = await db.update(s.cancellationPlans).set(updateData).where(eq(s.cancellationPlans.id, id)).returning();

      if (!updatedPlan) {
        throw new Error("Failed to update cancellation plan");
      }

      return {
        id: updatedPlan.id,
        name: updatedPlan.name,
        isActive: updatedPlan.isActive,
        createdAt: updatedPlan.createdAt,
        updatedAt: updatedPlan.updatedAt,
        adminCreatedBy: updatedPlan.adminCreatedBy,
        adminUpdatedBy: updatedPlan.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating cancellation plan:", error);
      throw new Error("Failed to update cancellation plan");
    }
  }

  /**
   * Delete a cancellation plan
   */
  static async deleteCancellationPlan(id: string, userId: string): Promise<void> {
    try {
      // Check if cancellation plan exists
      const [existingPlan] = await db
        .select({ id: s.cancellationPlans.id })
        .from(s.cancellationPlans)
        .where(eq(s.cancellationPlans.id, id))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Cancellation plan not found");
      }

      // Delete cancellation percentages first
      await db.delete(s.cancellationPercentages).where(eq(s.cancellationPercentages.cancellationPlanId, id));

      // Delete property cancellation plan associations
      await db.delete(s.propertyCancellationPlans).where(eq(s.propertyCancellationPlans.cancellationPlanId, id));

      // Delete the cancellation plan
      await db.delete(s.cancellationPlans).where(eq(s.cancellationPlans.id, id));
    } catch (error) {
      console.error("Error deleting cancellation plan:", error);
      throw new Error("Failed to delete cancellation plan");
    }
  }

  /**
   * Add a cancellation percentage to a cancellation plan
   */
  static async addCancellationPercentage(
    cancellationPlanId: string,
    input: CreateCancellationPercentageInput,
    userId: string
  ): Promise<CancellationPercentageData> {
    try {
      // Validate input
      if (input.percentage <= 0 || input.percentage > 100) {
        throw new Error("Percentage must be between 1 and 100");
      }

      if (input.days <= 0) {
        throw new Error("Days must be greater than 0");
      }

      // Check if cancellation plan exists
      const [existingPlan] = await db
        .select({ id: s.cancellationPlans.id })
        .from(s.cancellationPlans)
        .where(eq(s.cancellationPlans.id, cancellationPlanId))
        .limit(1);

      if (!existingPlan) {
        throw new Error("Cancellation plan not found");
      }

      // Check if days already exists for this plan
      const [existingPercentage] = await db
        .select({ id: s.cancellationPercentages.id })
        .from(s.cancellationPercentages)
        .where(
          and(
            eq(s.cancellationPercentages.cancellationPlanId, cancellationPlanId),
            eq(s.cancellationPercentages.days, input.days),
            eq(s.cancellationPercentages.lessThan, input.lessThan)
          )
        )
        .limit(1);

      if (existingPercentage) {
        throw new Error("Cancellation percentage for this days configuration already exists");
      }

      // Create cancellation percentage
      const [cancellationPercentage] = await db.insert(s.cancellationPercentages).values({
        cancellationPlanId,
        percentage: input.percentage.toString(),
        days: input.days,
        lessThan: input.lessThan,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        adminCreatedBy: userId,
        adminUpdatedBy: userId,
      }).returning();

      if (!cancellationPercentage) {
        throw new Error("Failed to create cancellation percentage");
      }

      return {
        id: cancellationPercentage.id,
        cancellationPlanId: cancellationPercentage.cancellationPlanId,
        percentage: cancellationPercentage.percentage,
        days: cancellationPercentage.days,
        lessThan: cancellationPercentage.lessThan,
        createdAt: cancellationPercentage.createdAt,
        updatedAt: cancellationPercentage.updatedAt,
        adminCreatedBy: cancellationPercentage.adminCreatedBy,
        adminUpdatedBy: cancellationPercentage.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error adding cancellation percentage:", error);
      throw new Error("Failed to add cancellation percentage");
    }
  }

  /**
   * Update a cancellation percentage
   */
  static async updateCancellationPercentage(
    id: string,
    input: UpdateCancellationPercentageInput,
    userId: string
  ): Promise<CancellationPercentageData> {
    try {
      // Check if cancellation percentage exists
      const [existingPercentage] = await db
        .select()
        .from(s.cancellationPercentages)
        .where(eq(s.cancellationPercentages.id, id))
        .limit(1);

      if (!existingPercentage) {
        throw new Error("Cancellation percentage not found");
      }

      // Validate input
      if (input.percentage !== undefined && (input.percentage <= 0 || input.percentage > 100)) {
        throw new Error("Percentage must be between 1 and 100");
      }

      if (input.days !== undefined && input.days <= 0) {
        throw new Error("Days must be greater than 0");
      }

      // Check if days already exists for this plan (excluding current percentage)
      if ((input.days !== undefined && input.days !== existingPercentage.days) ||
        (input.lessThan !== undefined && input.lessThan !== existingPercentage.lessThan)) {
        const [conflictingPercentage] = await db
          .select({ id: s.cancellationPercentages.id })
          .from(s.cancellationPercentages)
          .where(
            and(
              eq(s.cancellationPercentages.cancellationPlanId, existingPercentage.cancellationPlanId),
              eq(s.cancellationPercentages.days, input.days || existingPercentage.days),
              input.lessThan !== undefined
                ? eq(s.cancellationPercentages.lessThan, input.lessThan)
                : existingPercentage.lessThan !== null
                  ? eq(s.cancellationPercentages.lessThan, existingPercentage.lessThan)
                  : isNull(s.cancellationPercentages.lessThan),
              sql`${s.cancellationPercentages.id} != ${id}`
            )
          )
          .limit(1);

        if (conflictingPercentage) {
          throw new Error("Cancellation percentage for this days configuration already exists");
        }
      }

      // Update cancellation percentage
      const updateData: any = {};
      if (input.percentage !== undefined) updateData.percentage = input.percentage.toString();
      if (input.days !== undefined) updateData.days = input.days;
      if (input.lessThan !== undefined) updateData.lessThan = input.lessThan;
      updateData.adminUpdatedBy = userId;

      const [updatedPercentage] = await db.update(s.cancellationPercentages).set(updateData).where(eq(s.cancellationPercentages.id, id)).returning();

      if (!updatedPercentage) {
        throw new Error("Failed to update cancellation percentage");
      }

      return {
        id: updatedPercentage.id,
        cancellationPlanId: updatedPercentage.cancellationPlanId,
        percentage: updatedPercentage.percentage,
        days: updatedPercentage.days,
        lessThan: updatedPercentage.lessThan,
        createdAt: updatedPercentage.createdAt,
        updatedAt: updatedPercentage.updatedAt,
        adminCreatedBy: updatedPercentage.adminCreatedBy,
        adminUpdatedBy: updatedPercentage.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating cancellation percentage:", error);
      throw new Error("Failed to update cancellation percentage");
    }
  }

  /**
   * Delete a cancellation percentage
   */
  static async deleteCancellationPercentage(id: string, userId: string): Promise<void> {
    try {
      // Check if cancellation percentage exists
      const [existingPercentage] = await db
        .select({ id: s.cancellationPercentages.id })
        .from(s.cancellationPercentages)
        .where(eq(s.cancellationPercentages.id, id))
        .limit(1);

      if (!existingPercentage) {
        throw new Error("Cancellation percentage not found");
      }

      // Delete the cancellation percentage
      await db.delete(s.cancellationPercentages).where(eq(s.cancellationPercentages.id, id));
    } catch (error) {
      console.error("Error deleting cancellation percentage:", error);
      throw new Error("Failed to delete cancellation percentage");
    }
  }

  /**
   * Add a cancellation plan to a property
   */
  static async addPropertyCancellationPlan(
    propertyId: string,
    cancellationPlanId: string,
    input: CreatePropertyCancellationPlanInput,
    userId: string
  ): Promise<PropertyCancellationPlanData> {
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

      // Check if cancellation plan exists
      const [cancellationPlan] = await db
        .select({ id: s.cancellationPlans.id })
        .from(s.cancellationPlans)
        .where(eq(s.cancellationPlans.id, cancellationPlanId))
        .limit(1);

      if (!cancellationPlan) {
        throw new Error("Cancellation plan not found");
      }

      // Check if property cancellation plan association already exists
      const [existingPropertyCancellationPlan] = await db
        .select({ propertyId: s.propertyCancellationPlans.propertyId })
        .from(s.propertyCancellationPlans)
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId)
          )
        )
        .limit(1);

      if (existingPropertyCancellationPlan) {
        throw new Error("Cancellation plan is already associated with this property");
      }

      // Create property cancellation plan association
      const [propertyCancellationPlan] = await db.insert(s.propertyCancellationPlans).values({
        propertyId,
        cancellationPlanId,
        type: input.type,
        policy: input.policy || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: userId,
        updatedBy: userId,
      }).returning();

      if (!propertyCancellationPlan) {
        throw new Error("Failed to add cancellation plan to property");
      }

      return {
        propertyId: propertyCancellationPlan.propertyId,
        cancellationPlanId: propertyCancellationPlan.cancellationPlanId,
        type: propertyCancellationPlan.type,
        policy: propertyCancellationPlan.policy ?? "",
        createdAt: propertyCancellationPlan.createdAt,
        updatedAt: propertyCancellationPlan.updatedAt,
        createdBy: propertyCancellationPlan.createdBy,
        updatedBy: propertyCancellationPlan.updatedBy,
        adminCreatedBy: propertyCancellationPlan.adminCreatedBy,
        adminUpdatedBy: propertyCancellationPlan.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error adding property cancellation plan:", error);
      throw new Error("Failed to add cancellation plan to property");
    }
  }

  /**
   * Update property cancellation plan association
   */
  static async updatePropertyCancellationPlan(
    propertyId: string,
    cancellationPlanId: string,
    input: UpdatePropertyCancellationPlanInput,
    userId: string
  ): Promise<PropertyCancellationPlanData> {
    try {
      // Check if property cancellation plan association exists
      const [existingPropertyCancellationPlan] = await db
        .select()
        .from(s.propertyCancellationPlans)
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId)
          )
        )
        .limit(1);

      if (!existingPropertyCancellationPlan) {
        throw new Error("Property cancellation plan association not found");
      }

      // Update property cancellation plan association
      const updateData: any = {};
      if (input.type !== undefined) updateData.type = input.type;
      if (input.policy !== undefined) updateData.policy = input.policy;
      updateData.updatedBy = userId;

      const [updatedPropertyCancellationPlan] = await db
        .update(s.propertyCancellationPlans)
        .set(updateData)
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId)
          )
        )
        .returning();

      if (!updatedPropertyCancellationPlan) {
        throw new Error("Failed to update property cancellation plan");
      }

      return {
        propertyId: updatedPropertyCancellationPlan.propertyId,
        cancellationPlanId: updatedPropertyCancellationPlan.cancellationPlanId,
        type: updatedPropertyCancellationPlan.type,
        policy: updatedPropertyCancellationPlan.policy ?? "",
        createdAt: updatedPropertyCancellationPlan.createdAt,
        updatedAt: updatedPropertyCancellationPlan.updatedAt,
        createdBy: updatedPropertyCancellationPlan.createdBy,
        updatedBy: updatedPropertyCancellationPlan.updatedBy,
        adminCreatedBy: updatedPropertyCancellationPlan.adminCreatedBy,
        adminUpdatedBy: updatedPropertyCancellationPlan.adminUpdatedBy,
      };
    } catch (error) {
      console.error("Error updating property cancellation plan:", error);
      throw new Error("Failed to update property cancellation plan");
    }
  }

  /**
   * Remove a cancellation plan from a property
   */
  static async removePropertyCancellationPlan(propertyId: string, cancellationPlanId: string, userId: string): Promise<void> {
    try {
      // Check if property cancellation plan association exists
      const [existingPropertyCancellationPlan] = await db
        .select({ propertyId: s.propertyCancellationPlans.propertyId })
        .from(s.propertyCancellationPlans)
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId)
          )
        )
        .limit(1);

      if (!existingPropertyCancellationPlan) {
        throw new Error("Property cancellation plan association not found");
      }

      // Delete property cancellation plan association
      await db
        .delete(s.propertyCancellationPlans)
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId)
          )
        );
    } catch (error) {
      console.error("Error removing property cancellation plan:", error);
      throw new Error("Failed to remove cancellation plan from property");
    }
  }

  /**
   * Calculate cancellation refund for a booking
   */
  static async calculateCancellationRefund(
    propertyId: string,
    cancellationPlanId: string,
    daysUntilCheckin: number,
    bookingAmount: number
  ): Promise<CancellationCalculationResult> {
    try {
      // Get property cancellation plan with details
      const [propertyCancellationPlan] = await db
        .select({
          propertyId: s.propertyCancellationPlans.propertyId,
          cancellationPlanId: s.propertyCancellationPlans.cancellationPlanId,
          type: s.propertyCancellationPlans.type,
          policy: s.propertyCancellationPlans.policy,
          cancellationPlan: {
            id: s.cancellationPlans.id,
            name: s.cancellationPlans.name,
            isActive: s.cancellationPlans.isActive,
            createdAt: s.cancellationPlans.createdAt,
            updatedAt: s.cancellationPlans.updatedAt,
            adminCreatedBy: s.cancellationPlans.adminCreatedBy,
            adminUpdatedBy: s.cancellationPlans.adminUpdatedBy,
          },
        })
        .from(s.propertyCancellationPlans)
        .innerJoin(s.cancellationPlans, eq(s.propertyCancellationPlans.cancellationPlanId, s.cancellationPlans.id))
        .where(
          and(
            eq(s.propertyCancellationPlans.propertyId, propertyId),
            eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId),
            eq(s.cancellationPlans.isActive, true)
          )
        )
        .limit(1);

      if (!propertyCancellationPlan) {
        return {
          refundPercentage: 0,
          refundAmount: 0,
          appliedPlan: null,
          appliedPercentage: null,
        };
      }

      // Get cancellation percentages for this plan
      const percentages = await db
        .select({
          id: s.cancellationPercentages.id,
          cancellationPlanId: s.cancellationPercentages.cancellationPlanId,
          percentage: s.cancellationPercentages.percentage,
          days: s.cancellationPercentages.days,
          lessThan: s.cancellationPercentages.lessThan,
          createdAt: s.cancellationPercentages.createdAt,
          updatedAt: s.cancellationPercentages.updatedAt,
          adminCreatedBy: s.cancellationPercentages.adminCreatedBy,
          adminUpdatedBy: s.cancellationPercentages.adminUpdatedBy,
        })
        .from(s.cancellationPercentages)
        .where(eq(s.cancellationPercentages.cancellationPlanId, cancellationPlanId))
        .orderBy(asc(s.cancellationPercentages.days));

      if (percentages.length === 0) {
        return {
          refundPercentage: 0,
          refundAmount: 0,
          appliedPlan: propertyCancellationPlan.cancellationPlan,
          appliedPercentage: null,
        };
      }

      // Find the applicable percentage based on days until checkin
      let applicablePercentage: CancellationPercentageData | null = null;

      for (const percentage of percentages) {
        const percentageValue = parseFloat(percentage.percentage);

        if (percentage.lessThan) {
          // lessThan = true means "less than X days"
          if (daysUntilCheckin < percentage.days) {
            applicablePercentage = percentage;
            break;
          }
        } else {
          // lessThan = false means "more than X days"
          if (daysUntilCheckin >= percentage.days) {
            applicablePercentage = percentage;
          }
        }
      }

      if (!applicablePercentage) {
        return {
          refundPercentage: 0,
          refundAmount: 0,
          appliedPlan: propertyCancellationPlan.cancellationPlan,
          appliedPercentage: null,
        };
      }

      const refundPercentage = parseFloat(applicablePercentage.percentage);
      const refundAmount = (bookingAmount * refundPercentage) / 100;

      return {
        refundPercentage,
        refundAmount,
        appliedPlan: propertyCancellationPlan.cancellationPlan,
        appliedPercentage: applicablePercentage,
      };
    } catch (error) {
      console.error("Error calculating cancellation refund:", error);
      throw new Error("Failed to calculate cancellation refund");
    }
  }

  /**
   * Check if user has access to cancellation plan operations for a property
   */
  static async hasCancellationPlanAccess(propertyId: string, userId: string): Promise<boolean> {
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
      console.error("Error checking cancellation plan access:", error);
      return false;
    }
  }

  /**
   * Get all available cancellation plans (for admin use)
   */
  static async getAllCancellationPlans(): Promise<CancellationPlanData[]> {
    try {
      const cancellationPlans = await db
        .select({
          id: s.cancellationPlans.id,
          name: s.cancellationPlans.name,
          isActive: s.cancellationPlans.isActive,
          createdAt: s.cancellationPlans.createdAt,
          updatedAt: s.cancellationPlans.updatedAt,
          adminCreatedBy: s.cancellationPlans.adminCreatedBy,
          adminUpdatedBy: s.cancellationPlans.adminUpdatedBy,
        })
        .from(s.cancellationPlans)
        .orderBy(desc(s.cancellationPlans.createdAt));

      return cancellationPlans;
    } catch (error) {
      console.error("Error getting all cancellation plans:", error);
      throw new Error("Failed to get all cancellation plans");
    }
  }

  /**
   * Validate cancellation plan data
   */
  static validateCancellationPlanData(data: CreateCancellationPlanInput): CreateCancellationPlanInput {
    const validated = { ...data };

    // Validate name
    if (!validated.name || !validated.name.trim()) {
      throw new Error("Cancellation plan name is required");
    }
    validated.name = validated.name.trim();

    // Validate isActive
    if (typeof validated.isActive !== "boolean") {
      validated.isActive = true;
    }

    return validated;
  }

  /**
   * Validate cancellation percentage data
   */
  static validateCancellationPercentageData(data: CreateCancellationPercentageInput): CreateCancellationPercentageInput {
    const validated = { ...data };

    // Validate percentage
    if (!validated.percentage || validated.percentage <= 0 || validated.percentage > 100) {
      throw new Error("Percentage must be between 1 and 100");
    }

    // Validate days
    if (!validated.days || validated.days <= 0) {
      throw new Error("Days must be greater than 0");
    }

    // Validate lessThan
    if (typeof validated.lessThan !== "boolean") {
      validated.lessThan = true;
    }

    return validated;
  }

/**
 * Get cancellation percentages for a specific plan
 */
static async getCancellationPercentages(cancellationPlanId: string): Promise<CancellationPercentageData[]> {
  try {
    const percentages = await db
      .select({
        id: s.cancellationPercentages.id,
        cancellationPlanId: s.cancellationPercentages.cancellationPlanId,
        percentage: s.cancellationPercentages.percentage,
        days: s.cancellationPercentages.days,
        lessThan: s.cancellationPercentages.lessThan,
        createdAt: s.cancellationPercentages.createdAt,
        updatedAt: s.cancellationPercentages.updatedAt,
        adminCreatedBy: s.cancellationPercentages.adminCreatedBy,
        adminUpdatedBy: s.cancellationPercentages.adminUpdatedBy,
      })
      .from(s.cancellationPercentages)
      .where(eq(s.cancellationPercentages.cancellationPlanId, cancellationPlanId))
      .orderBy(asc(s.cancellationPercentages.days));

    return percentages;
  } catch (error) {
    console.error("Error getting cancellation percentages:", error);
    throw new Error("Failed to get cancellation percentages");
  }
}

/**
 * Check if cancellation plan is being used by any properties
 */
static async isCancellationPlanInUse(cancellationPlanId: string): Promise<boolean> {
  try {
    const [usage] = await db
      .select({ count: sql<number>`count(*)` })
      .from(s.propertyCancellationPlans)
      .where(eq(s.propertyCancellationPlans.cancellationPlanId, cancellationPlanId))
      .limit(1);

    if(usage) return usage.count > 0;
    return false;
  } catch (error) {
    console.error("Error checking cancellation plan usage:", error);
    throw new Error("Failed to check cancellation plan usage");
  }
}

/**
 * Search cancellation plans by name
 */
static async searchCancellationPlans(searchValue: string, limit: number = 5): Promise<CancellationPlanData[]> {
  try {
    const cancellationPlans = await db
      .select({
        id: s.cancellationPlans.id,
        name: s.cancellationPlans.name,
        isActive: s.cancellationPlans.isActive,
        createdAt: s.cancellationPlans.createdAt,
        updatedAt: s.cancellationPlans.updatedAt,
        adminCreatedBy: s.cancellationPlans.adminCreatedBy,
        adminUpdatedBy: s.cancellationPlans.adminUpdatedBy,
      })
      .from(s.cancellationPlans)
      .where(
        like(
          sql`LOWER(COALESCE(${s.cancellationPlans.name}, ''))`,
          `${searchValue.toLowerCase()}%`,
        ),
      )
      .limit(limit)
      .orderBy(desc(s.cancellationPlans.createdAt));

    return cancellationPlans;
  } catch (error) {
    console.error("Error searching cancellation plans:", error);
    throw new Error("Failed to search cancellation plans");
  }
}
} 