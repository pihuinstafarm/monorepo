import { db } from "@repo/db/db";
import { eq } from "@repo/db/drizzle-orm";
import { faqs } from "@repo/db/schema";

export class FaqService {
  static async createFaq(
    faqData: {
      question: string;
      answer: string;
      category?: string | null;
    },
    adminId: string
  ) {
    await db.insertAsAdmin(adminId, faqs, {
      question: faqData.question,
      answer: faqData.answer,
      category: faqData.category || null,
      weight: 0,
    } as any);
    
    return { success: "FAQ created successfully" };
  }

  static async updateFaq(
    faqId: string,
    faqData: {
      question: string;
      answer: string;
      category?: string | null;
    },
    adminId: string
  ) {
    const updatedFaqs = await db.updateAsAdmin(
      adminId,
      faqs,
      { 
        question: faqData.question,
        answer: faqData.answer,
        category: faqData.category || null,
      } as any,
      eq(faqs.id, faqId)
    );
    
    if (updatedFaqs.length === 0) {
      throw new Error("FAQ not found");
    }
    
    return { success: "FAQ updated successfully" };
  }

  static async deleteFaq(faqId: string, adminId: string) {
    const deletedFaqs = await db.deleteAsAdmin(
      adminId, 
      faqs, 
      eq(faqs.id, faqId)
    );
    
    if (deletedFaqs.length === 0) {
      throw new Error("FAQ not found");
    }
    
    return { success: "FAQ deleted successfully" };
  }
}