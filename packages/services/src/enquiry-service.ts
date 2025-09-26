import { db } from "@repo/db/db";
import { eq } from "@repo/db/drizzle-orm";
import { enquiries } from "@repo/db/schema";

export class EnquiryService {
  static async deleteEnquiry(enquiryId: string, adminId: string) {
    const deletedEnquiries = await db.deleteAsAdmin(
      adminId, 
      enquiries, 
      eq(enquiries.id, enquiryId)
    );
    
    if (deletedEnquiries.length === 0) {
      throw new Error("Enquiry not found");
    }
    
    return { success: "Enquiry deleted successfully" };
  }

  static async updateEnquiryStatus(
    enquiryId: string,
    status: "pending" | "in_progress" | "resolved" | "closed" | "spam",
    adminId: string,
    responseMessage?: string
  ) {
    const updateData: any = { 
      status,
      responseDate: new Date().toISOString()
    };
    
    if (responseMessage) {
      updateData.responseMessage = responseMessage;
    }

    const updatedEnquiries = await db.updateAsAdmin(
      adminId, 
      enquiries, 
      updateData, 
      eq(enquiries.id, enquiryId)
    );
    
    if (updatedEnquiries.length === 0) {
      throw new Error("Enquiry not found");
    }
    
    return { success: "Enquiry status updated successfully" };
  }
}