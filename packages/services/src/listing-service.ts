import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, and, like, or } from "@repo/db/drizzle-orm";
import { WhatsappService } from "./notifications/whatsapp-service.js";
import { config } from "./config/env.js";
type EnquiryDataDBFields = typeof s.enquiries.$inferSelect;

export interface CreateListingUserInput {
  mobileNumber: string;
  name: string;
  email?: string;
  gender?: "Male" | "Female" | "Other";
  whatsappNumber?: string;
}

export interface UpdateListingUserInput {
  name?: string;
  email?: string;
  gender?: "Male" | "Female" | "Other";
  whatsappNumber?: string;
}

export interface CreateSearchQueryInput {
  listingUserId?: string; // null if user not logged in
  location?: string; // search location text
  guestCount?: number;
  // TODO: Add other parameters when available from frontend
  // budgetMin?: number;
  // budgetMax?: number;
  // totalResults?: number;
}

export interface CreateViewEnquiryInput {
  listingUserId?: string; // null if user not logged in, use demo user id
  propertyId: string;
  eventType: "VIEW_PROPERTY" | "LIKE" | "SHARE" | "CONTACT_CLICK";
  eventMetadata?: Record<string, any>; // optional metadata
}

export interface CreateContactEnquiryInput {
  listingUserId: string;
  propertyId: string;
  guestSize: number;
  gatheringType: "Friends" | "Wedding" | "Corporate" | "Family";
  checkInDate: string; // date string in YYYY-MM-DD format
  checkOutDate: string; // date string in YYYY-MM-DD format
}

export class ListingService {



  // ------------------------------- HELPER FUNCTIONS -------------------------------
  /**
   * Authentication Helper Functions
   */

  // Verify user exists and return user data (for authentication middleware)
  async verifyUserByMobile(mobileNumber: string) {
    const user = await this.findUserByMobile(mobileNumber);
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  // Get user authentication data
  async getUserAuthData(mobileNumber: string) {
    const user = await this.findUserByMobile(mobileNumber);
    if (!user) {
      return null;
    }

    return {
      uid: user.id,
      phoneNumber: user.mobileNumber,
      name: user.name,
      email: user.email,
    };
  }

  // Helper function to format date
  private static getFormattedDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }

  // Helper function to format date and time
  private static getFormattedDateTime(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  }

  // Helper function to format mobile number with country code
   static formatMobileWithCountryCode(countryCode: string, mobileNumber: string): string {
    // Remove any existing country code or special characters
    const cleanNumber = mobileNumber.replace(/[^\d]/g, '');

    // Add country code if not present
    if (!cleanNumber.startsWith(countryCode.replace('+', ''))) {
      return `${countryCode}${cleanNumber}`;
    }

    return `+${cleanNumber}`;
  }

  // ------------------------------- USER FUNCTIONS -------------------------------

  /**
   * User Management Functions
   */

  // Find listing user by mobile number
  async findUserByMobile(mobileNumber: string) {
    // Format the phone number to ensure consistency
    const formattedPhone = ListingService.formatMobileWithCountryCode("+91", mobileNumber);
    console.log("Looking for user with formatted phone:", formattedPhone);
    
    const [user] = await db
      .select()
      .from(s.listingUsers)
      .where(eq(s.listingUsers.mobileNumber, formattedPhone))
      .limit(1);
    return user;
  }

  // Find listing user by ID
  async findUserById(id: string) {
    const [user] = await db
      .select()
      .from(s.listingUsers)
      .where(eq(s.listingUsers.id, id))
      .limit(1);
    return user;
  }

  // Create new listing user
  async createUser(data: CreateListingUserInput) {
    const [user] = await db
      .insert(s.listingUsers)
      .values({
        mobileNumber: data.mobileNumber,
        name: data.name,
        email: data.email,
        gender: data.gender,
        whatsappNumber: data.whatsappNumber,
      })
      .returning();
    return user;
  }

  // Update listing user
  async updateUser(id: string, data: UpdateListingUserInput) {
    const [user] = await db
      .update(s.listingUsers)
      .set(data)
      .where(eq(s.listingUsers.id, id))
      .returning();
    return user;
  }

  // Get or create user by mobile number (for login flow)
  async getOrCreateUserByMobile(mobileNumber: string, name?: string) {
    let user = await this.findUserByMobile(mobileNumber);

    if (!user) {
      user = await this.createUser({
        mobileNumber,
        name: name || "User", // Default name if not provided
      });
    }

    return user;
  }

  // ------------------------------- ENQUIRY FUNCTIONS -------------------------------

  /**
   * Search Enquery Logging Functions
   */

  // Find area by location text (for mapping location to areaId/stateId)
  async findAreaByLocation(location: string) {
    // Search in areas table by area name (case-insensitive)
    const areas = await db
      .select({
        id: s.areas.id,
        area: s.areas.area,
        cityId: s.areas.cityId,
      })
      .from(s.areas)
      .where(like(s.areas.area, `%${location}%`))
      .limit(5);

    if (areas.length > 0) {
      return areas[0]; // Return first match
    }

    // If no area found, try searching in cities
    const cities = await db
      .select({
        id: s.cities.id,
        city: s.cities.city,
        stateId: s.cities.stateId,
      })
      .from(s.cities)
      .where(like(s.cities.city, `%${location}%`))
      .limit(5);

    if (cities.length > 0) {
      const firstCity = cities[0];
      if (firstCity) {
        return {
          cityId: firstCity.id,
          stateId: firstCity.stateId ?? undefined,
        };
      }
    }

    // If no city found, try searching in states
    const states = await db
      .select({
        id: s.states.id,
        state: s.states.state,
      })
      .from(s.states)
      .where(like(s.states.state, `%${location}%`))
      .limit(5);

    if (states.length > 0 && states[0]) {
      return {
        stateId: states[0].id,
      };
    }

    return null; // No location match found
  }

  // Create search query entry
  async createSearchQuery(data: CreateSearchQueryInput) {
    // Only create search queries for logged-in users since listingUserId is required
    // if (!data.listingUserId) {
    //   return null;
    // }

    let areaId = null;
    let cityId = null;
    let stateId = null;

    // TODO: Add location mapping logic
    // if (data.location) {
    //   const locationMatch = await this.findAreaByLocation(data.location);
    //   if (locationMatch) {
    //     // Handle different return types from findAreaByLocation
    //     areaId = 'id' in locationMatch ? locationMatch.id : null;
    //     cityId = locationMatch.cityId || null;
    //     stateId = 'stateId' in locationMatch ? locationMatch.stateId || null : null;
    //   }
    // }

    // TODO: Replace with actual demo user id when available
    const demoUserId = "00000000-0000-0000-0000-000000000000"; // Dummy UUID
    const listingUserId = data.listingUserId || demoUserId;

    const [searchQuery] = await db
      .insert(s.searchQuery)
      .values({
        listingUserId,
        areaId,
        cityId,
        stateId,
        guestCount: data.guestCount || null,
        // TODO: Add other parameters when available from frontend
        budgetMin: null, // Default value for now
        budgetMax: null, // Default value for now
        totalResults: null, // Will be updated after search results are known
      })
      .returning();

    return searchQuery;
  }

  // Update search query with results count
  async updateSearchQueryResults(searchQueryId: string, totalResults: number) {
    const [searchQuery] = await db
      .update(s.searchQuery)
      .set({ totalResults })
      .where(eq(s.searchQuery.id, searchQueryId))
      .returning();

    return searchQuery;
  }

  /**
   * View Enquery Logging Functions
   */

  // Create view enquiry entry (for property clicks)
  async createViewEnquiry(data: CreateViewEnquiryInput) {
    // If user not logged in, use a demo user id for tracking
    // TODO: Replace with actual demo user id when available
    const demoUserId = "00000000-0000-0000-0000-000000000000"; // Dummy UUID

    const listingUserId = data.listingUserId || demoUserId;

    const [viewEnquiry] = await db
      .insert(s.viewEnquiry)
      .values({
        listingUserId,
        propertyId: data.propertyId,
        eventType: data.eventType,
        eventMetadata: data.eventMetadata || {},
      })
      .returning();

    return viewEnquiry;
  }

  /**
   * Contact Enquery Logging Functions
   */

  // Create contact enquiry entry (for contact property clicks)
  async createContactEnquiry(data: CreateContactEnquiryInput) {
    console.log('🚀 STARTED FUNCTION - createContactEnquiry');
    console.log('📋 createContactEnquiry input:', data);

    const [contactEnquiry] = await db
      .insert(s.contactEnquiry)
      .values({
        listingUserId: data.listingUserId,
        propertyId: data.propertyId,
        guestSize: data.guestSize,
        gatheringType: data.gatheringType,
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
      })
      .returning();

    console.log('📝 Contact enquiry created in database:', { enquiryId: contactEnquiry?.id });

    // Send notifications after successful enquiry creation
    try {
      console.log('📧 CALLING sendEnquiryConfirmationNotifications function...');

      // Get property details with owner information
      const [property] = await db
        .select({
          id: s.properties.id,
          propertyName: s.properties.propertyName,
          propertyCode: s.properties.propertyCode,
          address: s.properties.address,
          areaId: s.properties.areaId,
          cityId: s.properties.cityId,
        })
        .from(s.properties)
        .where(eq(s.properties.id, data.propertyId))
        .limit(1);

      if (!property) {
        console.log('❌ Property not found:', data.propertyId);
        return contactEnquiry;
      }

      // Get area and city information
      let areaName = 'Unknown Area';
      let cityName = 'Unknown City';

      if (property.areaId) {
        const [area] = await db
          .select({ area: s.areas.area })
          .from(s.areas)
          .where(eq(s.areas.id, property.areaId))
          .limit(1);
        if (area) areaName = area.area;
      }

      if (property.cityId) {
        const [city] = await db
          .select({ city: s.cities.city })
          .from(s.cities)
          .where(eq(s.cities.id, property.cityId))
          .limit(1);
        if (city) cityName = city.city;
      }

      // Get customer details
      const [customer] = await db
        .select({
          id: s.listingUsers.id,
          name: s.listingUsers.name,
          mobileNumber: s.listingUsers.mobileNumber,
          email: s.listingUsers.email,
        })
        .from(s.listingUsers)
        .where(eq(s.listingUsers.id, data.listingUserId))
        .limit(1);

      if (!customer) {
        console.log('❌ Customer not found:', data.listingUserId);
        return contactEnquiry;
      }

      // Get property owner details
      const [owner] = await db
        .select({
          id: s.users.id,
          firstName: s.users.firstName,
          lastName: s.users.lastName,
          mobileNumber: s.users.mobileNumber,
          whatsappNumber: s.users.whatsappNumber,
        })
        .from(s.users)
        .innerJoin(s.ownersOnProperties, eq(s.users.id, s.ownersOnProperties.ownerId))
        .where(eq(s.ownersOnProperties.propertyId, data.propertyId))
        .limit(1);

      if (!owner) {
        console.log('❌ Property owner not found for property:', data.propertyId);
        return contactEnquiry;
      }

      // Add owner name to property details for notification
      const propertyWithOwner = {
        ...property,
        ownerName: `${owner.firstName} ${owner.lastName}`
      };

      // Send notifications
      const notificationResult = await ListingService.sendEnquiryConfirmationNotifications(
        contactEnquiry,
        propertyWithOwner,
        customer,
        owner,
        areaName,
        cityName
      );

      console.log('📧 sendEnquiryConfirmationNotifications result:', notificationResult);

      if (!notificationResult.success) {
        console.error('❌ Failed to send enquiry confirmation notifications:', notificationResult.error);
      } else {
        console.log('✅ Enquiry confirmation notifications sent successfully!');
      }
    } catch (e) {
      console.error('❌ Notification error:', e);
    }

    console.log('✅ ENDED FUNCTION - createContactEnquiry');
    return contactEnquiry;
  }

  // ------------------------------- NOTIFICATION FUNCTIONS -------------------------------

  /**
   * Notification Functions
   */

  // Generate WhatsApp message for property owner about new enquiry
  static async generateOwnerEnquiryWhatsappMessage(
    enquiryDetail: any,
    propertyDetail: any,
    customerDetail: any,
    areaName: string,
    cityName: string
  ): Promise<string> {
    try {
      let whatsappMessage = `🏡 *New Property Enquiry - InstaFarms*\n\n`;
      whatsappMessage += `Hello ${propertyDetail.ownerName || 'Property Owner'},\n\n`;
      whatsappMessage += `🎉 You have received a new enquiry for your property!\n\n`;

      whatsappMessage += `📋 *Property Details:*\n`;
      whatsappMessage += `• Property: ${propertyDetail.propertyName} (${propertyDetail.propertyCode})\n`;
      whatsappMessage += `• Location: ${areaName}, ${cityName}\n`;
      whatsappMessage += `• Address: ${propertyDetail.address}\n\n`;

      whatsappMessage += `👤 *Customer Details:*\n`;
      whatsappMessage += `• Full Name: ${customerDetail.name}\n`;
      whatsappMessage += `• Mobile: ${customerDetail.mobileNumber}\n`;
      if (customerDetail.email) {
        whatsappMessage += `• Email: ${customerDetail.email}\n`;
      }
      whatsappMessage += `\n`;

      whatsappMessage += `📅 *Booking Request Details:*\n`;
      whatsappMessage += `• Check-in Date: ${this.getFormattedDate(enquiryDetail.checkInDate)}\n`;
      whatsappMessage += `• Check-out Date: ${this.getFormattedDate(enquiryDetail.checkOutDate)}\n`;
      whatsappMessage += `• Guest Count: ${enquiryDetail.guestSize}\n`;
      whatsappMessage += `• Gathering Type: ${enquiryDetail.gatheringType}\n\n`;

      whatsappMessage += `⏰ *Enquiry Details:*\n`;
      whatsappMessage += `• Submitted At: ${this.getFormattedDateTime(enquiryDetail.createdAt)}\n\n`;

      whatsappMessage += `📞 *Next Steps:*\n`;
      whatsappMessage += `Please review these details and contact the customer at your earliest convenience to discuss availability, pricing, and arrangements.\n\n`;

      whatsappMessage += `💡 *InstaFarms Support:*\n`;
      whatsappMessage += `For any assistance, contact us at ${config.SUPPORT_PHONE}\n\n`;

      whatsappMessage += `Thank you for being part of InstaFarms! 🏡✨`;

      return whatsappMessage;
    } catch (error) {
      console.log(`Error in generateOwnerEnquiryWhatsappMessage: ${error}`);
      return `New enquiry received for ${propertyDetail.propertyName} from ${customerDetail.name}. Contact: ${customerDetail.mobileNumber}`;
    }
  }

  // Generate WhatsApp message for customer after enquiry submission
  static async generateCustomerEnquiryWhatsappMessage(
    enquiryDetail: any,
    propertyDetail: any,
    customerDetail: any,
    ownerDetail: any,
    areaName: string,
    cityName: string
  ): Promise<string> {
    try {
      let whatsappMessage = `🏡 *Thank You for Your Interest - InstaFarms*\n\n`;
      whatsappMessage += `Hello ${customerDetail.name},\n\n`;
      whatsappMessage += `🙏 Thank you for showing interest in our property!\n\n`;

      whatsappMessage += `📋 *Property Details:*\n`;
      whatsappMessage += `• Property: ${propertyDetail.propertyName} (${propertyDetail.propertyCode})\n`;
      whatsappMessage += `• Location: ${areaName}, ${cityName}\n`;
      whatsappMessage += `• Address: ${propertyDetail.address}\n\n`;

      whatsappMessage += `👤 *Property Owner Details:*\n`;
      whatsappMessage += `• Name: ${ownerDetail.firstName} ${ownerDetail.lastName}\n`;
      whatsappMessage += `• Mobile: ${ownerDetail.mobileNumber}\n`;
      if (ownerDetail.whatsappNumber) {
        whatsappMessage += `• WhatsApp: ${ownerDetail.whatsappNumber}\n`;
      }
      whatsappMessage += `\n`;

      whatsappMessage += `📅 *Your Enquiry Details:*\n`;
      whatsappMessage += `• Check-in Date: ${this.getFormattedDate(enquiryDetail.checkInDate)}\n`;
      whatsappMessage += `• Check-out Date: ${this.getFormattedDate(enquiryDetail.checkOutDate)}\n`;
      whatsappMessage += `• Guest Count: ${enquiryDetail.guestSize}\n`;
      whatsappMessage += `• Gathering Type: ${enquiryDetail.gatheringType}\n\n`;

      whatsappMessage += `📞 *Next Steps:*\n`;
      whatsappMessage += `You can now directly contact the property owner for further discussion about availability, pricing, and arrangements.\n\n`;

      whatsappMessage += `💡 *InstaFarms Support:*\n`;
      whatsappMessage += `For any assistance, contact us at ${config.SUPPORT_PHONE}\n\n`;

      whatsappMessage += `We hope you find your perfect stay! 🏡✨`;

      return whatsappMessage;
    } catch (error) {
      console.log(`Error in generateCustomerEnquiryWhatsappMessage: ${error}`);
      return `Thank you for your enquiry for ${propertyDetail.propertyName}. Owner contact: ${ownerDetail.mobileNumber}`;
    }
  }

  // Send WhatsApp notification
  static async sendWhatsAppNotification(data: any): Promise<void> {
    try {
      const response = await WhatsappService.sendWhatsappMessage(data);

      const waId = response?.contacts?.[0]?.waId || response?.messages?.[0]?.id || "UNKNOWN";

      console.log(`✅ WhatsApp sent successfully, waId: ${waId}`);
    } catch (error: any) {
      console.error("❌ Error in sendWhatsAppNotification:", error.response?.data || error.message);
      throw error;
    }
  }

  // Send enquiry confirmation notifications
  static async sendEnquiryConfirmationNotifications(
    enquiryDetail: any,
    propertyDetail: any,
    customerDetail: any,
    ownerDetail: any,
    areaName: string,
    cityName: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🚀 STARTED NOTIFICATION FUNCTION - sendEnquiryConfirmationNotifications');
      console.log('📋 Starting enquiry confirmation notifications for enquiry', enquiryDetail.id);

      // 1. Generate WhatsApp message for owner
      console.log('📱 Generating WhatsApp message for owner...');
      // const ownerWhatsappMessage = await this.generateOwnerEnquiryWhatsappMessage(
      //   enquiryDetail,
      //   propertyDetail,
      //   customerDetail,
      //   areaName,
      //   cityName
      // );
      // console.log('📱 Owner WhatsApp message generated successfully');

      // 2. Send WhatsApp notification to owner
      if (ownerDetail && ownerDetail.mobileNumber) {
        console.log('📱 Sending WhatsApp notification to owner:', ownerDetail.mobileNumber);
        const ownerWhatsappData = {
          "phone": this.formatMobileWithCountryCode("+91", ownerDetail.mobileNumber),
          // phone: ownerDetail.mobileNumber,
          "template": {
            "name": config.WHATSAPP_ENQUIRY_ALERT_TEMPLATE_NAME,
            "language": {
              "code": "en"
            },
            "components": [
              // {
              //   "type": "header",
              //   "parameters": [
              //     {
              //       "type": "text",
              //       "text": propertyDetail.propertyName || 'Property Enquiry'
              //     }
              //   ]
              // },
              {
                "type": "body",
                "parameters": [
                  {
                    "type": "text",
                    "text": propertyDetail.ownerName || 'Property Owner'
                  },
                  {
                    "type": "text",
                    "text": propertyDetail.propertyName
                  },
                  {
                    "type": "text",
                    "text": `${areaName}, ${cityName}`
                  },
                  {
                    "type": "text",
                    "text": customerDetail.name
                  },
                  {
                    "type": "text",
                    "text": customerDetail.mobileNumber
                  },
                  {
                    "type": "text",
                    "text": this.getFormattedDate(enquiryDetail.checkInDate)
                  },
                  {
                    "type": "text",
                    "text": this.getFormattedDate(enquiryDetail.checkOutDate)
                  },
                  {
                    "type": "text",
                    "text": enquiryDetail.guestSize.toString()
                  },
                  {
                    "type": "text",
                    "text": enquiryDetail.gatheringType
                  },
                   {
                    "type": "text",
                    "text": enquiryDetail.createdAt
                  },
                  {
                    "type": "text",
                    "text": enquiryDetail.createdAt
                  }
                ]
              }
            ]
          }
        };

        await this.sendWhatsAppNotification(ownerWhatsappData);
        console.log(`✅ WhatsApp notification sent to owner: ${ownerDetail.mobileNumber}`);
      } else {
        console.log('⚠️ No owner mobile number found, skipping owner WhatsApp notification');
      }

      // 3. Generate WhatsApp message for customer
      console.log('📱 Generating WhatsApp message for customer...');
      // const customerWhatsappMessage = await this.generateCustomerEnquiryWhatsappMessage(
      //   enquiryDetail,
      //   propertyDetail,
      //   customerDetail,
      //   ownerDetail,
      //   areaName,
      //   cityName
      // );
      // console.log('📱 Customer WhatsApp message generated successfully');

      // 4. Send WhatsApp notification to customer
      if (customerDetail && customerDetail.mobileNumber) {
        console.log('📱 Sending WhatsApp notification to customer:', customerDetail.mobileNumber);
        const customerWhatsappData = {
          "phone": this.formatMobileWithCountryCode("+91", customerDetail.mobileNumber),
          // "phone": customerDetail.mobileNumber,
          "template": {
            "name": config.WHATSAPP_ENQUIRY_FOLLOW_UP_TEMPLATE_NAME,
            "language": {
              "code": "en"
            },
            "components": [
              // {
              //   type: "header",
              //   "parameters": [
              //     {
              //       "type": "text",
              //       "text": propertyDetail.propertyName || 'Property Enquiry'
              //     }
              //   ]
              // },
              {
                type: "body",
                "parameters": [
                  {
                    "type": "text",
                    "text": customerDetail.name
                  },
                  {
                    "type": "text",
                    "text": propertyDetail.propertyName
                  },
                  {
                    "type": "text",
                    "text": `${areaName}, ${cityName}`
                  },
                  {
                    "type": "text",
                    "text": `${ownerDetail.firstName} ${ownerDetail.lastName}`
                  },
                  {
                    "type": "text",
                    "text": ownerDetail.mobileNumber
                  },
                  {
                    "type": "text",
                    "text": ownerDetail.mobileNumber
                  }
                ]
              }
            ]
          }
        };

        await this.sendWhatsAppNotification(customerWhatsappData);
        console.log(`✅ WhatsApp notification sent to customer: ${customerDetail.mobileNumber}`);
      } else {
        console.log('⚠️ No customer mobile number found, skipping customer WhatsApp notification');
      }

      console.log(`✅ All enquiry confirmation notifications sent successfully for enquiry ${enquiryDetail.id}`);
      console.log('✅ ENDED NOTIFICATION FUNCTION - sendEnquiryConfirmationNotifications');
      return { success: true };

    } catch (error) {
      console.error(`❌ Error in sendEnquiryConfirmationNotifications for enquiry ${enquiryDetail.id}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  // ------------------------------- -------------------------------- -------------------------------
}

export const listingService = new ListingService();
