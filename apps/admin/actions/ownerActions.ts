"use server";

import { OwnersService } from "@repo/services/owners-service";
import { isAdmin } from "@/utils/admin-only";
import { ServerActionResult } from "@/utils/types";
import { revalidatePath } from "next/cache";

export async function addOwner(owner: {
  propertyId: string;
  ownerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment already exists
    const exists = await OwnersService.checkOwnerPropertyAssignment(
      owner.ownerId,
      owner.propertyId
    );

    if (exists) {
      throw new Error("Owner is already assigned to this property");
    }

    await OwnersService.assignOwnerToProperty(
      admin.id,
      owner.ownerId,
      owner.propertyId
    );

    revalidatePath("/admin");
    return { success: "User added as owner." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}

export async function removeOwner(owner: {
  propertyId: string;
  ownerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment exists before trying to remove
    const exists = await OwnersService.checkOwnerPropertyAssignment(
      owner.ownerId,
      owner.propertyId
    );

    if (!exists) {
      throw new Error("User is not registered as owner");
    }

    const result = await OwnersService.removeOwnerFromProperty(
      admin.id,
      owner.ownerId,
      owner.propertyId
    );

    revalidatePath("/admin");
    return { success: "Owner Removed" };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}