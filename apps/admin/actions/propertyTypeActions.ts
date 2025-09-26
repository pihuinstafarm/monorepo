"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { isAdmin } from "@/utils/admin-only";
import PropertyService from "@repo/services/property-service";

export const createPropertyType = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const name = formData.get("propertyType")?.toString();
    
    if (!name) {
      throw new Error("Please enter valid name.");
    }

    await PropertyService.createPropertyType(name, admin.id);
    revalidatePath("/admin");
    return { success: "Created new property type." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editPropertyType = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const name = formData.get("propertyType")?.toString();
    
    if (!name) {
      throw new Error("Please enter valid name.");
    }

    await PropertyService.updatePropertyType(id, name, admin.id);
    revalidatePath("/admin");
    return { success: "Property type updated." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deletePropertyType = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    await PropertyService.deletePropertyType(id, admin.id);
    revalidatePath("/admin");
    return { success: "Property type deleted." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};