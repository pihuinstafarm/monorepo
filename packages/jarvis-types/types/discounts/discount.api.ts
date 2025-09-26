import type {
  PropertyDiscountPlanData,
  DiscountPlanValueData,
} from "../index.ts";

export interface DiscountApiRequestBody {
  getDiscountPlansDb: { propertyId: string };
  createDiscountPlanDb: { 
    propertyId: string;
    name: string;
    isActive: boolean;
  };
  updateDiscountPlanDb: {
    id: string;
    name: string;
    isActive: boolean;
  };
  deleteDiscountPlanDb: { id: string };
  addDiscountPlanValueDb: {
    discountPlanId: string;
    minDays: number;
    discountPercentage?: number;
    flatDiscount?: number;
  };
  updateDiscountPlanValueDb: {
    id: string;
    minDays: number;
    discountPercentage?: number;
    flatDiscount?: number;
  };
  deleteDiscountPlanValueDb: { id: string };
}

export interface DiscountApiResponseBody {
  getDiscountPlansDb: PropertyDiscountPlanData[];
  createDiscountPlanDb: PropertyDiscountPlanData;
  updateDiscountPlanDb: PropertyDiscountPlanData;
  deleteDiscountPlanDb: void;
  addDiscountPlanValueDb: DiscountPlanValueData;
  updateDiscountPlanValueDb: DiscountPlanValueData;
  deleteDiscountPlanValueDb: void;
} 