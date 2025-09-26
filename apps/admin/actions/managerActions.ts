"use server";

import { ManagersService } from "@repo/services/managers-service";
import { isAdmin } from "@/utils/admin-only";
import { ServerActionResult } from "@/utils/types";
import { revalidatePath } from "next/cache";

export async function addManager(manager: {
  propertyId: string;
  managerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment already exists
    const exists = await ManagersService.checkManagerPropertyAssignment(
      manager.managerId,
      manager.propertyId
    );

    if (exists) {
      throw new Error("Manager is already assigned to this property");
    }

    await ManagersService.assignManagerToProperty(
      admin.id,
      manager.managerId,
      manager.propertyId
    );

    revalidatePath("/admin");
    return { success: "User added as manager." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}

export async function removeManager(manager: {
  propertyId: string;
  managerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment exists before trying to remove
    const exists = await ManagersService.checkManagerPropertyAssignment(
      manager.managerId,
      manager.propertyId
    );

    if (!exists) {
      throw new Error("User is not registered as manager");
    }

    await ManagersService.removeManagerFromProperty(
      admin.id,
      manager.managerId,
      manager.propertyId
    );

    revalidatePath("/admin");
    return { success: "Manager Removed" };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}