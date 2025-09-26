"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import SafetyHygieneService from "@repo/services/safety-hygiene-service";

export const createSafetyHygiene = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const icon = parseString(formData.get("icon")?.toString()) || null;

    if (!name) {
      throw new Error("Please enter safety & hygiene item name.");
    }

    await SafetyHygieneService.createSafetyHygiene(
      {
        name,
        icon,
      },
      admin.id
    );

    revalidatePath("/admin");
    return { success: "Created new safety & hygiene item." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editSafetyHygiene = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const icon = parseString(formData.get("icon")?.toString()) || null;

    if (!name) {
      throw new Error("Please enter valid safety & hygiene item name.");
    }

    await SafetyHygieneService.updateSafetyHygiene(
      id,
      {
        name,
        icon,
      },
      admin.id
    );

    revalidatePath("/admin");
    return { success: "Safety & hygiene item updated." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteSafetyHygiene = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    await SafetyHygieneService.deleteSafetyHygiene(id, admin.id);

    revalidatePath("/admin");
    return { success: "Safety & hygiene item deleted." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};