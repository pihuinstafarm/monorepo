"use server";

import { revalidatePath } from "next/cache";
import {
  CustomerData,
  ServerActionResult,
  ServerSearchResult,
} from "@/utils/types";
import { parseCustomerFormData, parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import CustomerService from "@repo/services/customer-service";

export const createCustomer = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const adminResult = await isAdmin();
    if (!adminResult || !adminResult.id) {
      throw new Error("Unauthorized");
    }

    const { firstName, lastName, mobileNumber, email, dob, gender } =
      parseCustomerFormData(formData);

    await CustomerService.createCustomer(
      {
        firstName,
        lastName,
        email,
        dob,
        mobileNumber,
        gender,
      },
      adminResult.id
    );

    revalidatePath("/admin");
    return { success: "Customer created." };
  } catch (err) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editCustomer = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const adminResult = await isAdmin();
    if (!adminResult || !adminResult.id) {
      throw new Error("Unauthorized");
    }

    const { firstName, lastName, mobileNumber, email, gender, dob } =
      parseCustomerFormData(formData);

    if (!id) {
      throw new Error("Invalid id.");
    }

    await CustomerService.updateCustomer(
      id,
      {
        firstName,
        lastName,
        mobileNumber,
        email,
        dob,
        gender,
      },
      adminResult.id
    );

    revalidatePath("/admin");
    return { success: "Customer data updated." };
  } catch (err) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteCustomer = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const adminResult = await isAdmin();
    if (!adminResult || !adminResult.id) {
      throw new Error("Unauthorized");
    }

    if (!id) {
      throw new Error("Invalid id.");
    }

    await CustomerService.deleteCustomer(id, adminResult.id);

    revalidatePath("/admin");
    return { success: "Customer deleted." };
  } catch (err) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const getCustomerById = async (
  id: string,
): Promise<ServerSearchResult<CustomerData>> => {
  try {
    const adminResult = await isAdmin();
    if (!adminResult || !adminResult.id) {
      throw new Error("Unauthorized");
    }

    const customer = await CustomerService.getCustomerById(id);

    if (!customer) {
      throw new Error("Customer not found");
    }

    return { data: customer };
  } catch (err) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const searchCustomer = async (
  formData: FormData,
): Promise<ServerSearchResult<CustomerData[]>> => {
  try {
    const adminResult = await isAdmin();
    if (!adminResult || !adminResult.id) {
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

    const customers = await CustomerService.searchCustomers(
      searchKey,
      searchValue,
      5
    );

    return { data: customers };
  } catch (err) {
    console.log("Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};