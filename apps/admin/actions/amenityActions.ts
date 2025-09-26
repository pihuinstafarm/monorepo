"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { AmenitiesService } from "@repo/services/amenities-service";

const amenitiesService = new AmenitiesService();

export const createAmenity = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const amenity = parseString(formData.get("amenity")?.toString());
    const icon = parseString(formData.get("icon")?.toString()) || "default-icon";

    if (!amenity || amenity.length === 0) {
      throw new Error("Please enter amenity name.");
    }

    const createData = {
      name: amenity,
      icon: icon,
      weight: 0, // Default weight
      isPaid: false, // Default value
      isUSP: false, // Default value
    };

    await amenitiesService.create("amenities", admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Created new amenity." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editAmenity = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const amenity = parseString(formData.get("amenity")?.toString());
    const icon = parseString(formData.get("icon")?.toString());

    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!amenity || amenity.length === 0) {
      throw new Error("Please enter valid amenity name.");
    }

    // Check if amenity exists before updating
    const existingAmenity = await amenitiesService.getById("amenities", id);
    if (!existingAmenity) {
      throw new Error("Amenity not found.");
    }

    const updateData = {
      name: amenity,
      ...(icon && { icon }), // Only include icon if provided
    };

    await amenitiesService.update("amenities", admin.id, id, updateData);
    
    revalidatePath("/admin");
    return { success: "Amenity updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteAmenity = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!id) {
      throw new Error("Invalid id.");
    }

    // Check if amenity exists before deleting
    const existingAmenity = await amenitiesService.getById("amenities", id);
    if (!existingAmenity) {
      throw new Error("Amenity not found.");
    }

    await amenitiesService.delete("amenities", admin.id, id);
    
    revalidatePath("/admin");
    return { success: "Amenity deleted." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};