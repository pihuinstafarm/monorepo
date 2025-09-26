"use server";

import { isAdmin } from "@/utils/admin-only";
import { ServerActionResult } from "@/utils/types";
import { EnquiryService } from "@repo/services/enquiry-service";
import { revalidatePath } from "next/cache";

export const deleteEnquiry = async (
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

    await EnquiryService.deleteEnquiry(id, admin.id);
      revalidatePath("/admin");
      return { success: "Enquiry deleted." };
    } catch (err) {
      if (err instanceof Error) {
        return { error: err.message };
      } else {
        return { error: "Server Error." };
      }
    }

  //   return await db
  //     .deleteAsAdmin(admin.id, enquiries, eq(enquiries.id, id))
  //     .then((res) => {
  //       if (res.length === 0) {
  //         return { error: "Enquiry not found." };
  //       }
  //       revalidatePath("/admin");
  //       return { success: "Enquiry deleted." };
  //     })
  //     .catch((err) => {
  //       console.log("DB Error: ", err);
  //       return { error: "Database error." };
  //     });
  // } catch (err) {
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
};

export const updateEnquiryStatus = async (
  id: string,
  status: "pending" | "in_progress" | "resolved" | "closed" | "spam",
  responseMessage?: string
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    if (!id) {
      return { error: "Invalid id." };
    }

    await EnquiryService.updateEnquiryStatus(id, status, admin.id, responseMessage);
      revalidatePath("/admin");
      return { success: "Enquiry status updated." };
    } catch (err) {
      if (err instanceof Error) {
        return { error: err.message };
      } else {
        return { error: "Server Error." };
      }
    }

  //   const updateData: any = { 
  //     status,
  //     responseDate: new Date().toISOString()
  //   };
    
  //   if (responseMessage) {
  //     updateData.responseMessage = responseMessage;
  //   }

  //   return await db
  //     .updateAsAdmin(admin.id, enquiries, updateData, eq(enquiries.id, id))
  //     .then((res) => {
  //       if (res.length === 0) {
  //         return { error: "Enquiry not found." };
  //       }
  //       revalidatePath("/admin");
  //       return { success: "Enquiry status updated." };
  //     })
  //     .catch((err) => {
  //       console.log("DB Error: ", err);
  //       return { error: "Database error." };
  //     });
  // } catch (err) {
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
};