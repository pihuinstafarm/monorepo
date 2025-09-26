"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { AmenitiesService } from "@repo/services/amenities-service";

const amenitiesService = new AmenitiesService();

export const createActivity = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const activity = parseString(formData.get("activity")?.toString());
    const icon = parseString(formData.get("icon")?.toString()) || "default-icon";

    if (!activity || activity.length === 0) {
      return { error: "Please enter activity name." };
    }

    const createData = {
      name: activity,
      icon: icon,
      weight: 0, // Default weight
      isPaid: false, // Default value
      isUSP: false, // Default value
    };

    await amenitiesService.create("activities", admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Created new activity." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editActivity = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const activity = parseString(formData.get("activity")?.toString());
    const icon = parseString(formData.get("icon")?.toString());

    if (!id) {
      return { error: "Invalid id." };
    }

    if (!activity || activity.length === 0) {
      return { error: "Please enter valid activity name." };
    }

    // Check if activity exists before updating
    const existingActivity = await amenitiesService.getById("activities", id);
    if (!existingActivity) {
      return { error: "Activity not found." };
    }

    const updateData = {
      name: activity,
      ...(icon && { icon }), // Only include icon if provided
    };

    await amenitiesService.update("activities", admin.id, id, updateData);
    
    revalidatePath("/admin");
    return { success: "Activity updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteActivity = async (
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

    // Check if activity exists before deleting
    const existingActivity = await amenitiesService.getById("activities", id);
    if (!existingActivity) {
      return { error: "Activity not found." };
    }

    await amenitiesService.delete("activities", admin.id, id);
    
    revalidatePath("/admin");
    return { success: "Activity deleted." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};