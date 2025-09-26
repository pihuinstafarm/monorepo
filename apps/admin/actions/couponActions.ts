"use server";

import { CouponService } from "@repo/services/coupon-service";
import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";

export const createCoupon = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const code = parseString(formData.get("code")?.toString())?.toUpperCase();
    const discountType = parseString(formData.get("discountType")?.toString());
    const discountPercentage = formData.get("discountPercentage")?.toString();
    const flatDiscount = formData.get("flatDiscount")?.toString();
    const minBookingAmount = parseInt(formData.get("minBookingAmount")?.toString() || "0");
    const maxDiscountAmount = parseInt(formData.get("maxDiscountAmount")?.toString() || "0");
    const maxUses = parseInt(formData.get("maxUses")?.toString() || "0");
    const applicableDays = JSON.parse(formData.get("applicableDays")?.toString() || "[]");
    const isActive = formData.get("isActive")?.toString() === "true";

    if (!name || !code) {
      return { error: "Please enter coupon name and code." };
    }

    // Prepare coupon input data
    const couponInput: any = {
      name,
      code,
      minBookingAmount,
      maxDiscountAmount,
      maxUses,
      applicableDays,
      isActive,
    };

    if (discountType === "percentage") {
      if (!discountPercentage) {
        return { error: "Please enter discount percentage." };
      }
      couponInput.discountPercentage = parseFloat(discountPercentage);
    } else if (discountType === "flat") {
      if (!flatDiscount) {
        return { error: "Please enter flat discount amount." };
      }
      couponInput.flatDiscount = parseInt(flatDiscount);
    }

    // Use CouponService to create the coupon
    await CouponService.createCoupon(couponInput, admin.id);
    
    revalidatePath("/admin");
    return { success: "Created new coupon." };
  } catch (err) {
    if (err instanceof Error) {
      if (err.message.includes("already exists")) {
        return { error: "Coupon code already exists." };
      }
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editCoupon = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const code = parseString(formData.get("code")?.toString())?.toUpperCase();
    const discountType = parseString(formData.get("discountType")?.toString());
    const discountPercentage = formData.get("discountPercentage")?.toString();
    const flatDiscount = formData.get("flatDiscount")?.toString();
    const minBookingAmount = parseInt(formData.get("minBookingAmount")?.toString() || "0");
    const maxDiscountAmount = parseInt(formData.get("maxDiscountAmount")?.toString() || "0");
    const maxUses = parseInt(formData.get("maxUses")?.toString() || "0");
    const applicableDays = JSON.parse(formData.get("applicableDays")?.toString() || "[]");
    const isActive = formData.get("isActive")?.toString() === "true";

    if (!id) {
      return { error: "Invalid id." };
    }

    if (!name || !code) {
      return { error: "Please enter coupon name and code." };
    }

    // Prepare coupon update data
    const couponUpdateInput: any = {
      name,
      code,
      minBookingAmount,
      maxDiscountAmount,
      maxUses,
      applicableDays,
      isActive,
    };

    if (discountType === "percentage") {
      if (!discountPercentage) {
        return { error: "Please enter discount percentage." };
      }
      couponUpdateInput.discountPercentage = parseFloat(discountPercentage);
      couponUpdateInput.flatDiscount = undefined; // Clear flat discount
    } else if (discountType === "flat") {
      if (!flatDiscount) {
        return { error: "Please enter flat discount amount." };
      }
      couponUpdateInput.flatDiscount = parseInt(flatDiscount);
      couponUpdateInput.discountPercentage = undefined; // Clear percentage discount
    }

    // Use CouponService to update the coupon
    await CouponService.updateCoupon(id, couponUpdateInput, admin.id);
    
    revalidatePath("/admin");
    return { success: "Coupon updated." };
  } catch (err) {
    if (err instanceof Error) {
      if (err.message.includes("not found")) {
        return { error: "Coupon not found." };
      }
      if (err.message.includes("already exists")) {
        return { error: "Coupon code already exists." };
      }
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteCoupon = async (
  id: string,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    if (!id) {
      return { error: "Invalid id." };
    }

    // Use CouponService to delete the coupon
    await CouponService.deleteCoupon(id, admin.id);
    
    revalidatePath("/admin");
    return { success: "Coupon deleted." };
  } catch (err) {
    if (err instanceof Error) {
      if (err.message.includes("not found")) {
        return { error: "Coupon not found." };
      }
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};