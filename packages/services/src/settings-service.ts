import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";

export interface SettingValue {
  homePageNumber?: string | null;
  supportNumber?: string | null;
  supportEmail?: string | null;
  whatsappNumber?: string | null;
  centralBookingNumber?: string | null;
  siteTitle?: string | null;
  siteMetaTitle?: string | null;
  siteMetaKeywords?: string | null;
  siteMetaDescription?: string | null;
  instafarmWatermarkUrl?: string | null;
  listingWatermarkUrl?: string | null;
}

export interface UpdateSettingsInput {
  settings: SettingValue;
  instafarmWatermarkUrl?: string | null;
  listingWatermarkUrl?: string | null;
}

export class SettingsService {
  async getSiteSettings() {
    const result = await db
      .select()
      .from(s.settings)
      .where(eq(s.settings.id, "site_settings"))
      .limit(1)
      .execute();
    
    return result[0] || null;
  }

  async updateSiteSettings(adminId: string, data: UpdateSettingsInput) {
    const existingSetting = await this.getSiteSettings();
    
    const settingData = {
      id: "site_settings",
      value: data.settings,
      description: "Site configuration settings including contact info, meta data, and watermarks",
      instafarmWatermarkUrl: data.instafarmWatermarkUrl,
      listingWatermarkUrl: data.listingWatermarkUrl,
    };

    if (existingSetting) {
      // Update existing settings
      const [result] = await db.updateAsAdmin(
        adminId,
        s.settings,
        settingData,
        eq(s.settings.id, "site_settings")
      );
      return result;
    } else {
      // Create new settings
      const [result] = await db.insertAsAdmin(adminId, s.settings, settingData);
      return result;
    }
  }

  async getWatermarkUrls() {
    const result = await this.getSiteSettings();
    return {
      instafarmWatermarkUrl: result?.instafarmWatermarkUrl || null,
      listingWatermarkUrl: result?.listingWatermarkUrl || null,
    };
  }
}