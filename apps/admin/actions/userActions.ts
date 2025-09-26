"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult, ServerSearchResult, User } from "@/utils/types";
import { parseString, parseUserFormData } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import UserService from "@repo/services/user-service";

export const createUser = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    const { firstName, lastName, mobileNumber, whatsappNumber, email } =
      parseUserFormData(formData);

    await UserService.createUser({
      firstName,
      lastName,
      mobileNumber,
      whatsappNumber,
      email,
    }, admin.id);

    revalidatePath("/admin");
    return { success: "User created." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editUser = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    const { firstName, lastName, mobileNumber, whatsappNumber, email } =
      parseUserFormData(formData);

    if (!id) {
      throw new Error("Invalid id.");
    }

    await UserService.updateUser(id, {
      firstName,
      lastName,
      mobileNumber,
      whatsappNumber,
      email,
    }, admin.id);

    revalidatePath("/admin");
    return { success: "User data updated." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteUser = async (id: string): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    if (!id) {
      throw new Error("Invalid id.");
    }

    await UserService.deleteUser(id, admin.id);

    revalidatePath("/admin");
    return { success: "User deleted." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const getUser = async (
  id: string,
): Promise<ServerSearchResult<any>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const user = await UserService.getUser(id);
    return { data: user as any };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const searchUser = async (
  formData: FormData,
): Promise<ServerSearchResult<any[]>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    const searchKeys = ["Name", "Email", "Mobile"] as const;
    const searchKey = searchKeys.find(
      (x) => x === formData.get("searchKey")?.toString(),
    );
    const searchValue = parseString(formData.get("searchValue")?.toString());

    if (!searchValue) {
      return { data: [] };
    }

    if (!searchKey) {
      throw new Error("Invalid search key.");
    }

    const users = await UserService.searchUsers(searchValue, searchKey);
    return { data: users };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};