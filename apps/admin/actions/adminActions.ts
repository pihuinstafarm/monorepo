"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseAdminFormData } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { AdminsService } from "@repo/services/admins-service";

const adminsService = new AdminsService();

export const createAdmin = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const { firstName, lastName, email, phoneNumber } =
      parseAdminFormData(formData);

    // Map the parsed data to match the service interface
    const createData = {
      firstName,
      lastName: lastName || undefined, // Convert null to undefined
      email,
      phoneNumber,
      gender: "Other" as const, // Default value since it's required in service
    };

    await adminsService.create(admin.id, createData);
    
    revalidatePath("/admin");
    return { success: "Admin added." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editAdmin = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const { firstName, lastName, email, phoneNumber } =
      parseAdminFormData(formData);

    if (!id) {
      throw new Error("Invalid id.");
    }

    // Map the parsed data to match the service interface
    const updateData = {
      firstName,
      lastName: lastName || undefined, // Convert null to undefined
      email,
      phoneNumber, // Keep as phoneNumber to match database schema
    };

    const result = await adminsService.update(admin.id, id, updateData);
    
    if (!result) {
      throw new Error("Admin not found.");
    }
    
    revalidatePath("/admin");
    return { success: "Admin updated." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteAdmin = async (id: string): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    if (!id) {
      throw new Error("Invalid id.");
    }

    // Check if admin exists before deleting
    const existingAdmin = await adminsService.getById(id);
    if (!existingAdmin) {
      throw new Error("Admin not found.");
    }

    await adminsService.delete(admin.id, id);
    
    revalidatePath("/admin");
    return { success: "Admin removed." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};