// BUILD ERROR
import type {
  PropertyDiscountPlanData,
  DiscountPlanValueData,
  DiscountApiResponseBody,
} from "@repo/jarvis-types";

import { DiscountService } from "@repo/services/discount-service";
import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";

export class DiscountController {
  userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * Get all discount plans for a property
   */
  async getDiscountPlansDb(propertyId: string): Promise<PropertyDiscountPlanData[]> {
    try {
      // Check if user has access to the property
      // const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      // if (!hasAccess) {
      //   throw new Error("Access denied to property discount plans");
      // }

      const discountPlans = await DiscountService.getPropertyDiscountPlans(propertyId);
      return discountPlans;
    } catch (error) {
      console.error("Error getting discount plans:", error);
      throw error;
    }
  }

  /**
   * Create a new discount plan for a property
   */
  async createDiscountPlanDb(
    propertyId: string,
    name: string,
    isActive: boolean
  ): Promise<PropertyDiscountPlanData> {
    try {
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      const discountPlan = await DiscountService.createDiscountPlan(
        propertyId,
        { name, isActive },
        this.userId
      );
      return discountPlan;
    } catch (error) {
      console.error("Error creating discount plan:", error);
      throw error;
    }
  }

  /**
   * Update an existing discount plan
   */
  async updateDiscountPlanDb(
    id: string,
    name: string,
    isActive: boolean
  ): Promise<PropertyDiscountPlanData> {
    try {
      // Get the discount plan to check property access
      const discountPlans = await DiscountService.getAllDiscountPlans();
      const targetPlan = discountPlans.find(plan => plan.id === id);
      
      if (!targetPlan) {
        throw new Error("Discount plan not found");
      }

      // Get property discount plan association to find the property
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, id))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      const propertyId = propertyDiscountPlan.propertyId;
      
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      const updatedPlan = await DiscountService.updateDiscountPlan(
        id,
        { name, isActive },
        this.userId
      );
      return updatedPlan;
    } catch (error) {
      console.error("Error updating discount plan:", error);
      throw error;
    }
  }

  /**
   * Delete a discount plan
   */
  async deleteDiscountPlanDb(id: string): Promise<void> {
    try {
      // Get the discount plan to check property access
      const discountPlans = await DiscountService.getAllDiscountPlans();
      const targetPlan = discountPlans.find(plan => plan.id === id);
      
      if (!targetPlan) {
        throw new Error("Discount plan not found");
      }

      // Get property discount plan association to find the property
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, id))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      const propertyId = propertyDiscountPlan.propertyId;
      
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      await DiscountService.deleteDiscountPlan(id, this.userId);
    } catch (error) {
      console.error("Error deleting discount plan:", error);
      throw error;
    }
  }

  /**
   * Add a discount plan value
   */
  async addDiscountPlanValueDb(
    discountPlanId: string,
    minDays: number,
    discountPercentage?: number,
    flatDiscount?: number
  ): Promise<DiscountPlanValueData> {
    try {
      // Get the discount plan to check property access
      const discountPlans = await DiscountService.getAllDiscountPlans();
      const targetPlan = discountPlans.find(plan => plan.id === discountPlanId);
      
      if (!targetPlan) {
        throw new Error("Discount plan not found");
      }

      // Get property discount plan association to find the property
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, discountPlanId))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      const propertyId = propertyDiscountPlan.propertyId;
      
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      const discountValue = await DiscountService.addDiscountPlanValue(
        discountPlanId,
        { minDays, discountPercentage, flatDiscount },
        this.userId
      );
      return discountValue;
    } catch (error) {
      console.error("Error adding discount plan value:", error);
      throw error;
    }
  }

  /**
   * Update a discount plan value
   */
  async updateDiscountPlanValueDb(
    id: string,
    minDays: number,
    discountPercentage?: number,
    flatDiscount?: number
  ): Promise<DiscountPlanValueData> {
    try {
      // Get the discount plan value to find the discount plan
      const [discountPlanValue] = await db
        .select({
          id: s.discountPlansValues.id,
          discountPlanId: s.discountPlansValues.discountPlanId,
        })
        .from(s.discountPlansValues)
        .where(eq(s.discountPlansValues.id, id))
        .limit(1);

      if (!discountPlanValue) {
        throw new Error("Discount plan value not found");
      }

      // Get property discount plan association to find the property
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, discountPlanValue.discountPlanId))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      const propertyId = propertyDiscountPlan.propertyId;
      
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      const updatedValue = await DiscountService.updateDiscountPlanValue(
        id,
        { minDays, discountPercentage, flatDiscount },
        this.userId
      );
      return updatedValue;
    } catch (error) {
      console.error("Error updating discount plan value:", error);
      throw error;
    }
  }

  /**
   * Delete a discount plan value
   */
  async deleteDiscountPlanValueDb(id: string): Promise<void> {
    try {
      // Get the discount plan value to find the discount plan
      const [discountPlanValue] = await db
        .select({
          id: s.discountPlansValues.id,
          discountPlanId: s.discountPlansValues.discountPlanId,
        })
        .from(s.discountPlansValues)
        .where(eq(s.discountPlansValues.id, id))
        .limit(1);

      if (!discountPlanValue) {
        throw new Error("Discount plan value not found");
      }

      // Get property discount plan association to find the property
      const [propertyDiscountPlan] = await db
        .select({
          propertyId: s.propertyDiscountPlans.propertyId,
        })
        .from(s.propertyDiscountPlans)
        .where(eq(s.propertyDiscountPlans.discountPlanId, discountPlanValue.discountPlanId))
        .limit(1);

      if (!propertyDiscountPlan) {
        throw new Error("Property discount plan not found");
      }

      const propertyId = propertyDiscountPlan.propertyId;
      
      // Check if user has access to the property
      const hasAccess = await DiscountService.hasDiscountPlanAccess(propertyId, this.userId);
      if (!hasAccess) {
        throw new Error("Access denied to property discount plans");
      }

      await DiscountService.deleteDiscountPlanValue(id, this.userId);
    } catch (error) {
      console.error("Error deleting discount plan value:", error);
      throw error;
    }
  }
} 