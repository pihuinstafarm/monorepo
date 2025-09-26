"use server";

import { CancellationService } from "@repo/services/cancellation-service";
import { revalidatePath } from "next/cache";
import { ServerActionResult, ServerSearchResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";

export const createCancellationPlan = async (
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

    // Get cancellation percentages
    const percentageArray = formData.getAll("percentage");
    const daysArray = formData.getAll("days");
    const lessThanArray = formData.getAll("lessThan");

    if (percentageArray.length === 0) {
      return { error: "Please add at least one cancellation tier." };
    }

    // Create cancellation plan using service
    const cancellationPlan = await CancellationService.createCancellationPlan(
      { name, isActive },
      admin.id
    );

    // Add cancellation percentages using service
    const percentages = percentageArray.map((_, index) => ({
      percentage: parseInt(percentageArray[index].toString()),
      days: parseInt(daysArray[index].toString()),
      lessThan: lessThanArray[index] === "true",
    }));

    for (const percentage of percentages) {
      await CancellationService.addCancellationPercentage(
        cancellationPlan.id,
        percentage,
        admin.id
      );
    }

    revalidatePath("/admin");
    return { success: "Cancellation plan created successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editCancellationPlan = async (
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

    // Get cancellation percentages
    const percentageArray = formData.getAll("percentage");
    const daysArray = formData.getAll("days");
    const lessThanArray = formData.getAll("lessThan");

    if (percentageArray.length === 0) {
      return { error: "Please add at least one cancellation tier." };
    }

    // Update cancellation plan using service
    await CancellationService.updateCancellationPlan(
      id,
      { name, isActive },
      admin.id
    );

    // Delete existing percentages and add new ones
    // Get existing percentages using service
    const existingPercentages = await CancellationService.getCancellationPercentages(id);
    
    // Delete existing percentages using service
    for (const percentage of existingPercentages) {
      await CancellationService.deleteCancellationPercentage(percentage.id, admin.id);
    }

    // Add new percentages using service
    const percentages = percentageArray.map((_, index) => ({
      percentage: parseInt(percentageArray[index].toString()),
      days: parseInt(daysArray[index].toString()),
      lessThan: lessThanArray[index] === "true",
    }));

    for (const percentage of percentages) {
      await CancellationService.addCancellationPercentage(
        id,
        percentage,
        admin.id
      );
    }

    revalidatePath("/admin");
    return { success: "Cancellation plan updated successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteCancellationPlan = async (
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

    // Check if the cancellation plan is being used by any properties using service
    const isInUse = await CancellationService.isCancellationPlanInUse(id);

    if (isInUse) {
      return { 
        error: "Cannot delete cancellation plan. It is currently being used by one or more properties." 
      };
    }

    // Delete cancellation plan using service (this will handle percentages and associations)
    await CancellationService.deleteCancellationPlan(id, admin.id);

    revalidatePath("/admin");
    return { success: "Cancellation plan deleted successfully." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const searchCancellationPlan = async (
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

    // Use CancellationService to search cancellation plans
    let searchResults;
    
    if (searchKey === "Name") {
      searchResults = await CancellationService.searchCancellationPlans(searchValue, 5);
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