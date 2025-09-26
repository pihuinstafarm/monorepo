"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { SettingsService } from "@repo/services/settings-service";
import { uploadImageAction } from "./imageActions";

const settingsService = new SettingsService();

export const getSiteSettings = async () => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const settings = await settingsService.getSiteSettings();
    return settings;
  } catch (err) {
    console.log("Service Error: ", err);
    throw new Error("Failed to fetch settings");
  }
};

export const updateSiteSettings = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    // Parse form data
    const homePageNumber = parseString(formData.get("homePageNumber")?.toString());
    const supportNumber = parseString(formData.get("supportNumber")?.toString());
    const supportEmail = parseString(formData.get("supportEmail")?.toString());
    const whatsappNumber = parseString(formData.get("whatsappNumber")?.toString());
    const centralBookingNumber = parseString(formData.get("centralBookingNumber")?.toString());
    const siteTitle = parseString(formData.get("siteTitle")?.toString());
    const siteMetaTitle = parseString(formData.get("siteMetaTitle")?.toString());
    const siteMetaKeywords = parseString(formData.get("siteMetaKeywords")?.toString());
    const siteMetaDescription = parseString(formData.get("siteMetaDescription")?.toString());

    // Handle file uploads (you'll need to implement file upload logic)
    const instafarmWatermark = formData.get("instafarmWatermark") as File | null;
    const listingWatermark = formData.get("listingWatermark") as File | null;

    // Basic validation
    if (!siteTitle || siteTitle.length === 0) {
      return { error: "Site title is required." };
    }

    if (supportEmail && !isValidEmail(supportEmail)) {
      return { error: "Please enter a valid support email." };
    }

    // Prepare settings data
    const settings = {
      homePageNumber,
      supportNumber,
      supportEmail,
      whatsappNumber,
      centralBookingNumber,
      siteTitle,
      siteMetaTitle,
      siteMetaKeywords,
      siteMetaDescription,
    };

    // Handle watermark file uploads (you'll need to implement your file upload logic)
    let instafarmWatermarkUrl;
    let listingWatermarkUrl;

    if (instafarmWatermark && instafarmWatermark.size > 0) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', instafarmWatermark);
      uploadFormData.append('folder', 'watermarks');

      const uploadResult = await uploadImageAction(uploadFormData);
      if (uploadResult.success) {
        instafarmWatermarkUrl = uploadResult.success.url;
      } else {
        return { error: uploadResult.error || "Failed to upload instafarm watermark" };
      }
    }

    if (listingWatermark && listingWatermark.size > 0) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', listingWatermark);
      uploadFormData.append('folder', 'watermarks');

      const uploadResult = await uploadImageAction(uploadFormData);
      if (uploadResult.success) {
        listingWatermarkUrl = uploadResult.success.url;
      } else {
        return { error: uploadResult.error || "Failed to upload listing watermark" };
      }
    }

    const updateData = {
      settings,
      ...(instafarmWatermarkUrl && { instafarmWatermarkUrl }),
      ...(listingWatermarkUrl && { listingWatermarkUrl }),
    };

    await settingsService.updateSiteSettings(admin.id, updateData);

    revalidatePath("/admin/settings");
    return { success: "Settings updated successfully." };
  } catch (err) {
    console.log("Service Error: ", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}