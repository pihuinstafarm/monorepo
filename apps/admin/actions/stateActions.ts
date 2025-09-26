"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { isAdmin } from "@/utils/admin-only";
import { StatesService } from "@repo/services/states-service";

export const createState = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const state = formData.get("state")?.toString();

    if (!state || state.length === 0) {
      throw new Error("Please enter state name.");
    }

    const createData = {
      state: state.trim(),
      weight: 0, // Default weight
      featured: false, // Default featured
      slug: state.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""), // Generate slug from state name
    };

    await StatesService.createState(admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Created new state." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editState = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const state = formData.get("state")?.toString();

    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!state || state.length === 0) {
      throw new Error("Please enter valid name.");
    }

    // Check if state exists before updating
    const existingState = await StatesService.getStateById(id);
    if (!existingState) {
      throw new Error("State not found.");
    }

    const updateData = {
      state: state.trim(),
      slug: state.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""), // Update slug based on state name
    };

    await StatesService.updateState(admin.id, id, updateData);
    
    revalidatePath("/admin");
    return { success: "State updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteState = async (id: string): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!id) {
      throw new Error("Invalid id.");
    }

    // Check if state exists before deleting
    const existingState = await StatesService.getStateById(id);
    if (!existingState) {
      throw new Error("State not found.");
    }

    await StatesService.deleteState(admin.id, id);
    
    revalidatePath("/admin");
    return { success: "State deleted." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};