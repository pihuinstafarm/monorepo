"use server";

import { DiscountService } from "@repo/services/discount-service";
import { revalidatePath } from "next/cache";
import { ServerActionResult, ServerSearchResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";

export const createDiscountPlan = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const isActive = formData.get("isActive") === "true";

    if (!name || name.length === 0) {
      return { error: "Please enter plan name." };
    }

    // Get discount plan values
    const minDaysArray = formData.getAll("minDays");
    const discountPercentageArray = formData.getAll("discountPercentage");
    const flatDiscountArray = formData.getAll("flatDiscount");

    if (minDaysArray.length === 0) {
      return { error: "Please add at least one discount tier." };
    }

    // Create discount plan using service
    const discountPlan = await DiscountService.createGlobalDiscountPlan(
      { name, isActive },
      admin.id
    );

    // Add discount plan values using service
    const values = minDaysArray.map((_, index) => ({
      minDays: parseInt(minDaysArray[index].toString()),
      discountPercentage: discountPercentageArray[index]?.toString() ? parseFloat(discountPercentageArray[index].toString()) : undefined,
      flatDiscount: flatDiscountArray[index] ? parseInt(flatDiscountArray[index].toString()) : undefined,
    }));

    for (const value of values) {
      await DiscountService.addGlobalDiscountPlanValue(
        discountPlan.id,
        value,
        admin.id
      );
    }

    revalidatePath("/admin");
    return { success: "Discount plan created successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editDiscountPlan = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const isActive = formData.get("isActive") === "true";

    if (!id) {
      return { error: "Invalid id." };
    }

    if (!name || name.length === 0) {
      return { error: "Please enter plan name." };
    }

    // Get discount plan values
    const minDaysArray = formData.getAll("minDays");
    const discountPercentageArray = formData.getAll("discountPercentage");
    const flatDiscountArray = formData.getAll("flatDiscount");

    if (minDaysArray.length === 0) {
      return { error: "Please add at least one discount tier." };
    }

    // Update discount plan using service
    await DiscountService.updateGlobalDiscountPlan(
      id,
      { name, isActive },
      admin.id
    );

    // Get existing values and delete them using service
    const existingValues = await DiscountService.getDiscountPlanValues(id);
    
    for (const value of existingValues) {
      await DiscountService.deleteDiscountPlanValue(value.id, admin.id);
    }

    // Add new values using service
    const values = minDaysArray.map((_, index) => ({
      minDays: parseInt(minDaysArray[index].toString()),
      discountPercentage: discountPercentageArray[index]?.toString() ? parseFloat(discountPercentageArray[index].toString()) : undefined,
      flatDiscount: flatDiscountArray[index] ? parseInt(flatDiscountArray[index].toString()) : undefined,
    }));

    for (const value of values) {
      await DiscountService.addGlobalDiscountPlanValue(
        id,
        value,
        admin.id
      );
    }

    revalidatePath("/admin");
    return { success: "Discount plan updated successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteDiscountPlan = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    if (!id) {
      return { error: "Invalid id." };
    }

    // Delete discount plan using service (this will handle values and associations)
    await DiscountService.deleteGlobalDiscountPlan(id, admin.id);

    revalidatePath("/admin");
    return { success: "Discount plan deleted successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const searchDiscountPlan = async (
  formData: FormData,
): Promise<ServerSearchResult<any[]>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const searchKeys = ["Name"] as const;
    const searchKey = searchKeys.find(
      (x) => x === formData.get("searchKey")?.toString(),
    );
    const searchValue = parseString(formData.get("searchValue")?.toString());

    if (!searchValue) {
      return { data: [] };
    }

    if (!searchKey) {
      throw new Error("Invalid search key.");
    }

    // Use DiscountService to search discount plans
    let searchResults;
    
    if (searchKey === "Name") {
      searchResults = await DiscountService.searchDiscountPlans(searchValue, 5);
    } else {
      throw new Error("Invalid search key.");
    }

    // Format the response
    const result = searchResults.map(plan => ({
      id: plan.id,
      name: plan.name,
      isActive: plan.isActive,
    }));

    return { data: result };
  } catch (err: any) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};