"use server";

import { isAdmin } from "@/utils/admin-only";
import { parseString } from "@/utils/server-utils";
import { ServerActionResult } from "@/utils/types";
import { FaqService } from "@repo/services/faq-service";
import { revalidatePath } from "next/cache";

export const createFAQ = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const question = parseString(formData.get("question")?.toString());
    const answer = parseString(formData.get("answer")?.toString());
    const category = parseString(formData.get("category")?.toString());

    if (question && question.length > 0 && answer && answer.length > 0) {
      await FaqService.createFaq(
        {
          question: question,
          answer: answer,
          category: category || null,
        },
        admin.id
      );
      
      revalidatePath("/admin/faqs");
      return { success: "Created new FAQ." };
    }
    return { error: "Please enter question and answer." };
  } catch (err) {
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }

  //   if (question && question.length > 0 && answer && answer.length > 0) {
  //     return await db
  //       .insertAsAdmin(admin.id, faqs, {
  //         question: question,
  //         answer: answer,
  //         category: category || null,
  //         weight: 0,
  //       } as any)
  //       .then(() => {
  //         revalidatePath("/admin/faqs");
  //         return { success: "Created new FAQ." };
  //       })
  //       .catch((err) => {
  //         console.log("DB Error: ", err);
  //         return { error: "Database error." };
  //       });
  //   }
  //   return { error: "Please enter question and answer." };
  // } catch (err) {
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
};

export const editFAQ = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }
    
    const question = parseString(formData.get("question")?.toString());
    const answer = parseString(formData.get("answer")?.toString());
    const category = parseString(formData.get("category")?.toString());

    if (!id) {
      return { error: "Invalid id." };
    }

    if (question && question.length > 0 && answer && answer.length > 0) {
        await FaqService.updateFaq(
          id,
          {
            question: question,
            answer: answer,
            category: category || null,
          },
          admin.id
        );
        
        revalidatePath("/admin/faqs");
        return { success: "FAQ updated." };
      }

      return { error: "Please enter valid question and answer." };
    } catch (err) {
      if (err instanceof Error) {
        return { error: err.message };
      } else {
        return { error: "Server Error." };
      }
    }

  //   if (question && question.length > 0 && answer && answer.length > 0) {
  //     return await db
  //       .updateAsAdmin(
  //         admin.id,
  //         faqs,
  //         { 
  //           question: question,
  //           answer: answer,
  //           category: category || null,
  //         } as any,
  //         eq(faqs.id, id)
  //       )
  //       .then((res) => {
  //         if (res.length === 0) {
  //           return { error: "FAQ not found." };
  //         }
  //         revalidatePath("/admin/faqs");
  //         return { success: "FAQ updated." };
  //       })
  //       .catch((err) => {
  //         console.log("DB Error: ", err);
  //         return { error: "Database error." };
  //       });
  //   }

  //   return { error: "Please enter valid question and answer." };
  // } catch (err) {
  //   if (err instanceof Error) {
  //     return { error: err.message };
  //   } else {
  //     return { error: "Server Error." };
  //   }
  // }
};

export const deleteFAQ = async (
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

    await FaqService.deleteFaq(id, admin.id);
      revalidatePath("/admin/faqs");
      return { success: "FAQ deleted." };
    } catch (err) {
      if (err instanceof Error) {
        return { error: err.message };
      } else {
        return { error: "Server Error." };
      }
    }

  //   return await db
  //     .deleteAsAdmin(admin.id, faqs, eq(faqs.id, id))
  //     .then((res) => {
  //       if (res.length === 0) {
  //         return { error: "FAQ not found." };
  //       }
  //       revalidatePath("/admin/faqs");
  //       return { success: "FAQ deleted." };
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