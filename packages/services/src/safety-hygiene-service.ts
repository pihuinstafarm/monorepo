import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import { safetyHygieneFields } from "@repo/db/fields";

export interface CreateSafetyHygieneInput {
  name: string;
  icon?: string | null;
}

export interface UpdateSafetyHygieneInput {
  name: string;
  icon?: string | null;
}

export class SafetyHygieneService {
  /**
   * Create a new safety & hygiene item
   */
  static async createSafetyHygiene(
    input: CreateSafetyHygieneInput,
    userId: string
  ) {
    if (!input.name || input.name.trim().length === 0) {
      throw new Error("Please enter safety & hygiene item name.");
    }

    try {
      const result = await db.insertAsAdmin(userId, s.safetyHygiene, {
        name: input.name.trim(),
        // icon: input.icon || null,
      });

      if (!result.length) {
        throw new Error("Failed to create safety & hygiene item");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Update an existing safety & hygiene item
   */
  static async updateSafetyHygiene(
    id: string,
    input: UpdateSafetyHygieneInput,
    userId: string
  ) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    if (!input.name || input.name.trim().length === 0) {
      throw new Error("Please enter valid safety & hygiene item name.");
    }

    try {
      const updateData: { name: string; icon?: string | null } = {
        name: input.name.trim(),
      };

      if (input.icon !== undefined) {
        updateData.icon = input.icon;
      }

      const result = await db.updateAsAdmin(
        userId,
        s.safetyHygiene,
        updateData,
        eq(s.safetyHygiene.id, id)
      );

      if (result.length === 0) {
        throw new Error("Safety & hygiene item not found.");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Delete a safety & hygiene item
   */
  static async deleteSafetyHygiene(id: string, userId: string) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    try {
      const result = await db.deleteAsAdmin(
        userId,
        s.safetyHygiene,
        eq(s.safetyHygiene.id, id)
      );

      if (result.length === 0) {
        throw new Error("Safety & hygiene item not found.");
      }

      return result[0];
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Get all safety & hygiene items
   */
  static async getAllSafetyHygiene() {
    try {
      const result = await db
        .select(safetyHygieneFields)
        .from(s.safetyHygiene)
        .orderBy(s.safetyHygiene.name);

      return result;
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Get safety & hygiene item by ID
   */
  static async getSafetyHygieneById(id: string) {
    if (!id) {
      throw new Error("Invalid id.");
    }

    try {
      const [result] = await db
        .select(safetyHygieneFields)
        .from(s.safetyHygiene)
        .where(eq(s.safetyHygiene.id, id))
        .limit(1);

      return result || null;
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }

  /**
   * Get safety & hygiene items by property ID
   */
  static async getSafetyHygieneByPropertyId(propertyId: string) {
    if (!propertyId) {
      throw new Error("Invalid property id.");
    }

    try {
      const result = await db
        .select(safetyHygieneFields)
        .from(s.safetyHygiene)
        .leftJoin(
          s.safetyHygieneOnProperties,
          eq(s.safetyHygiene.id, s.safetyHygieneOnProperties.safetyHygieneId)
        )
        .where(eq(s.safetyHygieneOnProperties.propertyId, propertyId))
        .orderBy(s.safetyHygiene.name);

      return result;
    } catch (err) {
      console.log("DB Error: ", err);
      throw new Error("Database error.");
    }
  }
}

export default SafetyHygieneService;