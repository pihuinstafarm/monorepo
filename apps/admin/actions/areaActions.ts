"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult, AreaWithLocation } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { AreasService } from "@repo/services/areas-service";

const areasService = new AreasService();

export const createArea = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const area = parseString(formData.get("area")?.toString());
    const cityId = parseString(formData.get("cityId")?.toString());

    if (!area || area.length === 0) {
      throw new Error("Invalid Area Name.");
    }

    if (!cityId || cityId.length === 0) {
      throw new Error("Invalid City.");
    }

    // Check if area already exists in the same city
    const existingArea = await areasService.checkExisting(area, cityId);
    if (existingArea) {
      throw new Error("Area already exists in this city.");
    }

    const createData = {
      area,
      city_id: cityId,
      weight: "0", // Default weight
      featured: false, // Default featured
      slug: area.toLowerCase().replace(/\s+/g, "-"), // Generate slug from area name
    };

    await areasService.create(admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Created new area." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editArea = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const area = parseString(formData.get("area")?.toString());
    const cityId = parseString(formData.get("cityId")?.toString());

    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!area || area.length === 0) {
      throw new Error("Invalid Area Name.");
    }

    if (!cityId || cityId.length === 0) {
      throw new Error("Invalid City.");
    }

    // Check if area exists before updating
    const existingArea = await areasService.getById(id);
    if (!existingArea) {
      throw new Error("Area not found.");
    }

    // Check if the new area name already exists in the same city (excluding current area)
    const duplicateArea = await areasService.checkExisting(area, cityId);
    if (duplicateArea && duplicateArea.id !== id) {
      throw new Error("Area already exists in this city.");
    }

    const updateData = {
      area,
      city_id: cityId,
      slug: area.toLowerCase().replace(/\s+/g, "-"), // Update slug based on area name
    };

    await areasService.update(admin.id, id, updateData);
    
    revalidatePath("/admin");
    return { success: "Area updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteArea = async (id: string): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!id) {
      throw new Error("Invalid id.");
    }

    // Check if area exists before deleting
    const existingArea = await areasService.getById(id);
    if (!existingArea) {
      throw new Error("Area not found.");
    }

    await areasService.delete(admin.id, id);
    
    revalidatePath("/admin");
    return { success: "Area deleted." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const getAreas = async (
  cityId: string,
): Promise<{ data?: AreaWithLocation[]; error?: string }> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!cityId) {
      throw new Error("Invalid city ID.");
    }

    // Use the service paginate method to filter by city
    const areas = await areasService.paginate({
      searchByCityId: cityId,
      orderBy: "area",
      sortorder: "asc",
    });

    // Transform the service response to match AreaWithLocation interface
    const transformedAreas: AreaWithLocation[] = areas.map((area: any) => ({
      id: area.id,
      area: area.area,
      cityId: area.cityId,
      city: area.city ? {
        id: area.cityId,
        city: area.city,
      } : null,
      state: area.state ? {
        id: area.stateId,
        state: area.state,
      } : null,
    }));

    return { data: transformedAreas };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};