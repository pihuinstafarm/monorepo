"use server";

import { isAdmin } from "@/utils/admin-only";
import { parseString } from "@/utils/server-utils";
import { City, ServerActionResult } from "@/utils/types";
import { CitiesService } from "@repo/services/cities-service";
import { revalidatePath } from "next/cache";

export const createCity = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const city = parseString(formData.get("city")?.toString());
    const stateId = parseString(formData.get("stateId")?.toString());

    if (!city || city.length === 0) {
      throw new Error("Invalid City Name.");
    }

    if (!stateId || stateId.length === 0) {
      throw new Error("Invalid State.");
    }

    // Check if city already exists in the same state
    const cityExists = await CitiesService.checkCityExists(city, stateId);
    if (cityExists) {
      throw new Error("City already exists in this state.");
    }

    const createData = {
      city,
      stateId,
      weight: 0, // Default weight
      featured: false, // Default featured
      slug: city.toLowerCase().replace(/\s+/g, "-"), // Generate slug from city name
    };

    await CitiesService.createCity(admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Created new city." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editCity = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const city = parseString(formData.get("city")?.toString());
    const stateId = parseString(formData.get("stateId")?.toString());

    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!city || city.length === 0) {
      throw new Error("Invalid City Name.");
    }

    if (!stateId || stateId.length === 0) {
      throw new Error("Invalid State.");
    }

    // Check if city exists before updating
    const existingCity = await CitiesService.getCityById(id);
    if (!existingCity) {
      throw new Error("City not found.");
    }

    // Check if the new city name already exists in the same state (excluding current city)
    const cityExists = await CitiesService.checkCityExists(city, stateId);
    if (cityExists && existingCity.cities.id !== id) {
      throw new Error("City already exists in this state.");
    }

    const updateData = {
      city,
      stateId,
      slug: city.toLowerCase().replace(/\s+/g, "-"), // Update slug based on city name
    };

    await CitiesService.updateCity(admin.id, id, updateData);
    
    revalidatePath("/admin");
    return { success: "City updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteCity = async (id: string): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!id) {
      throw new Error("Invalid id.");
    }

    // Check if city exists before deleting
    const cityExists = await CitiesService.checkCityExistsById(id);
    if (!cityExists) {
      throw new Error("City not found.");
    }

    // Check if city is in use (has areas or properties)
    const cityInUse = await CitiesService.checkCityInUse(id);
    if (cityInUse) {
      throw new Error("Cannot delete city. It has associated areas or properties.");
    }

    await CitiesService.deleteCity(admin.id, id);
    
    revalidatePath("/admin");
    return { success: "City deleted." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const getCities = async (
  stateId: string,
): Promise<{ data?: City[]; error?: string }> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!stateId) {
      throw new Error("Invalid state ID.");
    }

    // Use the service paginate method to filter by state
    const cities = await CitiesService.paginateCities({
      searchByStateId: stateId,
      orderBy: "city",
      sortorder: "asc",
    });

    // Transform the service response to match City interface
    const transformedData: City[] = cities.map((row: any) => ({
      id: row.cities.id,
      city: row.cities.city,
      stateId: row.cities.stateId,
      slug: row.cities.slug || null,
      weight: row.cities.weight || "0",
      featured: row.cities.featured || false,
      adminCreatedBy: row.cities.adminCreatedBy,
      adminUpdatedBy: row.cities.adminUpdatedBy,
      state: row.states ? {
        id: row.states.id,
        state: row.states.state,
      } : null,
    }));

    return { data: transformedData };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};