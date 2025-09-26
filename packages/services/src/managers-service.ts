import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, ilike, or, desc, asc, SQL, and } from "@repo/db/drizzle-orm";

export interface CreateManagerInput {
  firstName: string;
  lastName?: string;
  email?: string;
  mobileNumber: string;
  whatsappNumber?: string;
  gender: "Male" | "Female";
  alternateContact?: string;
  addressDetails?: any;
}

export interface UpdateManagerInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  mobileNumber?: string;
  whatsappNumber?: string;
  gender?: "Male" | "Female";
  alternateContact?: string;
  addressDetails?: any;
}

export interface PaginateManagersInput {
  pageNumber: number;
  perPage: number;
  orderBy: string;
  sortorder: "asc" | "desc";
  searchBy?: "firstName" | "lastName" | "email" | "mobileNumber";
  searchKey?: string;
  attributes?: string;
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

export class ManagersService {
  static async getAllManagers() {
    return await db
      .select(selectFields)
      .from(s.users)
      .innerJoin(
        s.managersOnProperties,
        eq(s.users.id, s.managersOnProperties.managerId)
      )
      .groupBy(s.users.id)
      .execute();
  }

  static async paginateManagers(params: PaginateManagersInput) {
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
    } else if (searchKey) {
      whereCondition = or(
        ilike(s.users.firstName, `%${searchKey}%`),
        ilike(s.users.lastName, `%${searchKey}%`),
        ilike(s.users.mobileNumber, `%${searchKey}%`),
        ilike(s.users.email, `%${searchKey}%`)
      );
    }

    let orderColumn;
    switch (orderBy) {
      case "first_name":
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
        s.managersOnProperties,
        eq(s.users.id, s.managersOnProperties.managerId)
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

  static async getManagerById(id: string) {
    const [manager] = await db
      .select(selectFields)
      .from(s.users)
      .innerJoin(
        s.managersOnProperties,
        eq(s.users.id, s.managersOnProperties.managerId)
      )
      .where(eq(s.users.id, id))
      .groupBy(s.users.id)
      .limit(1)
      .execute();

    return manager || null;
  }

  static async createManager(adminUid: string, data: CreateManagerInput) {
    const [newUser] = await db.insertAsAdmin(adminUid, s.users, data);
    return newUser;
  }

  static async updateManager(
    adminUid: string,
    id: string,
    data: UpdateManagerInput
  ) {
    const [updatedUser] = await db.updateAsAdmin(
      adminUid,
      s.users,
      data,
      eq(s.users.id, id)
    );
    return updatedUser;
  }

  static async deleteManager(adminUid: string, id: string) {
    await db.deleteAsAdmin(adminUid, s.users, eq(s.users.id, id));
  }

  // New methods for manager-property relationship management
  static async assignManagerToProperty(
    adminUid: string,
    managerId: string,
    propertyId: string
  ) {
    const [result] = await db.insertAsAdmin(
      adminUid,
      s.managersOnProperties,
      {
        managerId,
        propertyId,
      }
    );
    return result;
  }

  static async removeManagerFromProperty(
    adminUid: string,
    managerId: string,
    propertyId: string
  ) {
    const result = await db.deleteAsAdmin(
      adminUid,
      s.managersOnProperties,
      and(
        eq(s.managersOnProperties.managerId, managerId),
        eq(s.managersOnProperties.propertyId, propertyId)
      )
    );
    return result;
  }

  static async checkManagerPropertyAssignment(
    managerId: string,
    propertyId: string
  ): Promise<boolean> {
    const [existing] = await db
      .select({ id: s.managersOnProperties.managerId })
      .from(s.managersOnProperties)
      .where(
        and(
          eq(s.managersOnProperties.managerId, managerId),
          eq(s.managersOnProperties.propertyId, propertyId)
        )
      )
      .limit(1);
    return !!existing;
  }
}