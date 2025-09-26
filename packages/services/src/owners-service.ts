import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, ilike, desc, asc, SQL, or, and } from "@repo/db/drizzle-orm";

export interface CreateOwnerInput {
  firstName: string;
  lastName?: string;
  email: string;
  mobileNumber: string;
  whatsappNumber?: string;
  gender?: "Male" | "Female" | "Other";
  alternatContact?: string;
  addressDetails?: any;
  bankDetails?: any;
}

export interface UpdateOwnerInput {
  firstName?: string;
  lastName?: string;
  email?: string | null;
  mobileNumber?: string;
  whatsappNumber?: string;
  gender?: "Male" | "Female" | "Other";
  alternatContact?: string | null;
  addressDetails?: any;
  bankDetails?: any;
}

export interface PaginateOwnersInput {
  pageNumber: number;
  perPage: number;
  orderBy: string;
  sortorder: "asc" | "desc";
  searchBy?:
    | "firstName"
    | "lastName"
    | "email"
    | "mobileNumber"
    | "whatsappNumber";
  searchKey?: string;
}

const selectFields = {
  id: s.users.id,
  firstName: s.users.firstName,
  lastName: s.users.lastName,
  email: s.users.email,
  mobileNumber: s.users.mobileNumber,
  whatsappNumber: s.users.whatsappNumber,
  gender: s.users.gender,
  alternateContact: s.users.alternateContact,
  addressDetails: s.users.addressDetails,
  bankAccounts: s.users.bankAccounts,
  createdAt: s.users.createdAt,
  updatedAt: s.users.updatedAt,
  createdBy: s.users.createdBy,
  updatedBy: s.users.updatedBy,
  adminCreatedBy: s.users.adminCreatedBy,
  adminUpdatedBy: s.users.adminUpdatedBy,
};

export class OwnersService {
  static async getAllOwners() {
    return await db
      .select(selectFields)
      .from(s.users)
      .innerJoin(
        s.ownersOnProperties,
        eq(s.users.id, s.ownersOnProperties.ownerId)
      )
      .groupBy(s.users.id)
      .execute();
  }

  static async paginateOwners(params: PaginateOwnersInput) {
    const { pageNumber, perPage, orderBy, sortorder, searchBy, searchKey } =
      params;
    const offset = (pageNumber - 1) * perPage;

    let whereCondition: SQL | undefined;
    if (searchBy && searchKey) {
      switch (searchBy) {
        case "firstName":
          whereCondition = ilike(s.users.firstName, `%${searchKey}%`);
          break;
        case "lastName":
          whereCondition = ilike(s.users.lastName, `%${searchKey}%`);
          break;
        case "email":
          whereCondition = ilike(s.users.email, `%${searchKey}%`);
          break;
        case "mobileNumber":
          whereCondition = ilike(s.users.mobileNumber, `%${searchKey}%`);
          break;
      }
    }

    let orderColumn;
    switch (orderBy) {
      case "firstName":
        orderColumn = s.users.firstName;
        break;
      case "email":
        orderColumn = s.users.email;
        break;
      case "mobileNumber":
        orderColumn = s.users.mobileNumber;
        break;
      default:
        orderColumn = s.users.createdAt;
    }

    const orderByClause =
      sortorder === "asc" ? asc(orderColumn) : desc(orderColumn);

    let baseQuery = db
      .select(selectFields)
      .from(s.users)
      .innerJoin(
        s.ownersOnProperties,
        eq(s.users.id, s.ownersOnProperties.ownerId)
      )
      .$dynamic();

    if (whereCondition) {
      baseQuery = baseQuery.where(whereCondition);
    }

    return await baseQuery
      .groupBy(s.users.id)
      .orderBy(orderByClause)
      .limit(perPage)
      .offset(offset)
      .execute();
  }

  static async getOwnerById(id: string) {
    const [owner] = await db
      .select(selectFields)
      .from(s.users)
      .where(eq(s.users.id, id))
      .limit(1)
      .execute();

    return owner || null;
  }

  static async createOwner(adminUid: string, data: CreateOwnerInput) {
    const [newUser] = await db.insertAsAdmin(adminUid, s.users, data);
    return newUser;
  }

  static async updateOwner(
    adminUid: string,
    id: string,
    data: UpdateOwnerInput
  ) {
    const [updatedUser] = await db.updateAsAdmin(
      adminUid,
      s.users,
      data,
      eq(s.users.id, id)
    );
    return updatedUser;
  }

  static async deleteOwner(adminUid: string, id: string) {
    await db.deleteAsAdmin(adminUid, s.users, eq(s.users.id, id));
  }

  static async checkOwnerExistsByMobile(mobileNumber: string) {
    const [existingUser] = await db
      .select({ id: s.users.id })
      .from(s.users)
      .where(eq(s.users.mobileNumber, mobileNumber))
      .limit(1);

    return existingUser || null;
  }

  static async processOwnersFromCSV(adminUid: string, owners: any[]) {
    const results = [];

    for (const ownerData of owners) {
      try {
        const existingUser = await this.checkOwnerExistsByMobile(
          ownerData.mobileNumber
        );

        if (existingUser) {
          // Update existing user
          const updatedUser = await this.updateOwner(
            adminUid,
            existingUser.id,
            ownerData
          );
          if (updatedUser) {
            results.push(updatedUser);
          }
        } else {
          // Create new user
          const newUser = await this.createOwner(adminUid, ownerData);
          if (newUser) {
            results.push(newUser);
          }
        }
      } catch (error: any) {
        console.error("Failed to process owner:", error);
      }
    }

    return results;
  }

  // New methods for owner-property relationship management
  static async assignOwnerToProperty(
    adminUid: string,
    ownerId: string,
    propertyId: string
  ) {
    const [result] = await db.insertAsAdmin(
      adminUid,
      s.ownersOnProperties,
      {
        ownerId,
        propertyId,
      }
    );
    return result;
  }

  static async removeOwnerFromProperty(
    adminUid: string,
    ownerId: string,
    propertyId: string
  ) {
    const result = await db.deleteAsAdmin(
      adminUid,
      s.ownersOnProperties,
      and(
        eq(s.ownersOnProperties.ownerId, ownerId),
        eq(s.ownersOnProperties.propertyId, propertyId)
      )
    );
    return result;
  }

  static async checkOwnerPropertyAssignment(
    ownerId: string,
    propertyId: string
  ): Promise<boolean> {
    const [existing] = await db
      .select({ id: s.ownersOnProperties.ownerId })
      .from(s.ownersOnProperties)
      .where(
        and(
          eq(s.ownersOnProperties.ownerId, ownerId),
          eq(s.ownersOnProperties.propertyId, propertyId)
        )
      )
      .limit(1);
    return !!existing;
  }
}