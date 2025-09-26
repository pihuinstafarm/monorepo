"use server";

import { CaretakersService } from "@repo/services/caretakers-service";
import { isAdmin } from "@/utils/admin-only";
import { ServerActionResult } from "@/utils/types";
import { revalidatePath } from "next/cache";

export async function addCaretaker(caretaker: {
  propertyId: string;
  caretakerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment already exists
    const exists = await CaretakersService.checkCaretakerPropertyAssignment(
      caretaker.caretakerId,
      caretaker.propertyId
    );

    if (exists) {
      throw new Error("Caretaker is already assigned to this property");
    }

    await CaretakersService.assignCaretakerToProperty(
      admin.id,
      caretaker.caretakerId,
      caretaker.propertyId
    );

    revalidatePath("/admin");
    return { success: "User added as caretaker." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}

export async function removeCaretaker(caretaker: {
  propertyId: string;
  caretakerId: string;
}): Promise<ServerActionResult> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Check if assignment exists before trying to remove
    const exists = await CaretakersService.checkCaretakerPropertyAssignment(
      caretaker.caretakerId,
      caretaker.propertyId
    );

    if (!exists) {
      throw new Error("User is not registered as caretaker");
    }

    await CaretakersService.removeCaretakerFromProperty(
      admin.id,
      caretaker.caretakerId,
      caretaker.propertyId
    );

    revalidatePath("/admin");
    return { success: "Caretaker Removed" };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
}