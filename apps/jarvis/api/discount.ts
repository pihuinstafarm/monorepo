import { api } from "./api";
import {
  PropertyDiscountPlanData,
  DiscountPlanValueData,
  DiscountApiRequestBody,
  DiscountApiResponseBody,
} from "@/types";

export class DiscountController {
  /**
   * Get all discount plans for a property
   */
  async getDiscountPlansDb(propertyId: string): Promise<PropertyDiscountPlanData[]> {
    const data: DiscountApiRequestBody["getDiscountPlansDb"] = { propertyId };

    const res = await api.post<DiscountApiResponseBody["getDiscountPlansDb"]>(
      "/getDiscountPlansDb",
      data
    );
    return res.data;
  }

  /**
   * Create a new discount plan for a property
   */
  async createDiscountPlanDb(
    propertyId: string,
    name: string,
    isActive: boolean
  ): Promise<PropertyDiscountPlanData> {
    const data: DiscountApiRequestBody["createDiscountPlanDb"] = {
      propertyId,
      name,
      isActive,
    };

    const res = await api.post<DiscountApiResponseBody["createDiscountPlanDb"]>(
      "/createDiscountPlanDb",
      data
    );
    return res.data;
  }

  /**
   * Update an existing discount plan
   */
  async updateDiscountPlanDb(
    id: string,
    name: string,
    isActive: boolean
  ): Promise<PropertyDiscountPlanData> {
    const data: DiscountApiRequestBody["updateDiscountPlanDb"] = {
      id,
      name,
      isActive,
    };

    const res = await api.post<DiscountApiResponseBody["updateDiscountPlanDb"]>(
      "/updateDiscountPlanDb",
      data
    );
    return res.data;
  }

  /**
   * Delete a discount plan
   */
  async deleteDiscountPlanDb(id: string): Promise<void> {
    const data: DiscountApiRequestBody["deleteDiscountPlanDb"] = { id };

    const res = await api.post<DiscountApiResponseBody["deleteDiscountPlanDb"]>(
      "/deleteDiscountPlanDb",
      data
    );
    return res.data;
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
    const data: DiscountApiRequestBody["addDiscountPlanValueDb"] = {
      discountPlanId,
      minDays,
      discountPercentage,
      flatDiscount,
    };

    const res = await api.post<DiscountApiResponseBody["addDiscountPlanValueDb"]>(
      "/addDiscountPlanValueDb",
      data
    );
    return res.data;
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
    const data: DiscountApiRequestBody["updateDiscountPlanValueDb"] = {
      id,
      minDays,
      discountPercentage,
      flatDiscount,
    };

    const res = await api.post<DiscountApiResponseBody["updateDiscountPlanValueDb"]>(
      "/updateDiscountPlanValueDb",
      data
    );
    return res.data;
  }

  /**
   * Delete a discount plan value
   */
  async deleteDiscountPlanValueDb(id: string): Promise<void> {
    const data: DiscountApiRequestBody["deleteDiscountPlanValueDb"] = { id };

    const res = await api.post<DiscountApiResponseBody["deleteDiscountPlanValueDb"]>(
      "/deleteDiscountPlanValueDb",
      data
    );
    return res.data;
  }
} 