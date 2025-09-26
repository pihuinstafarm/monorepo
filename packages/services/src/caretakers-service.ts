import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, or, ilike, desc, asc, SQL, and } from "@repo/db/drizzle-orm";

export interface CreateCaretakerInput {
  firstName: string;
  lastName?: string;
  email?: string;
  mobileNumber: string;
  whatsappNumber?: string;
  gender: "Male" | "Female" | "Other";
  alternateContact?: string;
  addressDetails?: any[];
}

export interface UpdateCaretakerInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  mobileNumber?: string;
  whatsappNumber?: string;
  gender?: "Male" | "Female" | "Other";
  alternateContact?: string;
  addressDetails?: any[];
}

export interface PaginateCaretakersInput {
  pageNumber: number;
  perPage: number;
  orderBy: string;
  sortorder: "asc" | "desc";
  searchBy?: "first_name" | "last_name" | "email" | "phone";
  searchKey?: string;
  attributes?: string;
}

const selectedColumns = {
  id: s.users.id,
  firstName: s.users.firstName,
  lastName: s.users.lastName,
  mobileNumber: s.users.mobileNumber,
  whatsappNumber: s.users.whatsappNumber,
  email: s.users.email,
  gender: s.users.gender,
  alternateContact: s.users.alternateContact,
  bankAccounts: s.users.bankAccounts,
  addressDetails: s.users.addressDetails,
};

export class CaretakersService {
  static async getAllCaretakers() {
    return await db
      .select(selectedColumns)
      .from(s.users)
      .innerJoin(
        s.caretakersOnProperties,
        eq(s.users.id, s.caretakersOnProperties.caretakerId)
      )
      .groupBy(s.users.id)
      .execute();
  }

  static async paginateCaretakers(params: PaginateCaretakersInput) {
    const { pageNumber, perPage, orderBy, sortorder, searchBy, searchKey } =
      params;
    const offset = (pageNumber - 1) * perPage;

    let whereCondition: SQL | undefined;
    if (searchBy && searchKey) {
      switch (searchBy) {
        case "first_name":
          whereCondition = ilike(s.users.firstName, `%${searchKey}%`);
          break;
        case "last_name":
          whereCondition = ilike(s.users.lastName, `%${searchKey}%`);
          break;
        case "email":
          whereCondition = ilike(s.users.email, `%${searchKey}%`);
          break;
        case "phone":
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
      case "phone":
        orderColumn = s.users.mobileNumber;
        break;
      default:
        orderColumn = s.users.createdAt;
    }

    const orderByClause =
      sortorder === "asc" ? asc(orderColumn) : desc(orderColumn);

    let baseQuery = db
      .select(selectedColumns)
      .from(s.users)
      .innerJoin(
        s.caretakersOnProperties,
        eq(s.users.id, s.caretakersOnProperties.caretakerId)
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

  static async getCaretakerById(id: string) {
    const [caretaker] = await db
      .select(selectedColumns)
      .from(s.users)
      .innerJoin(
        s.caretakersOnProperties,
        eq(s.users.id, s.caretakersOnProperties.caretakerId)
      )
      .where(eq(s.users.id, id))
      .limit(1)
      .execute();

    return caretaker || null;
  }

  static async createCaretaker(adminUid: string, data: CreateCaretakerInput) {
    const [newUser] = await db.insertAsAdmin(adminUid, s.users, data);
    return newUser;
  }

  static async updateCaretaker(
    adminUid: string,
    id: string,
    data: UpdateCaretakerInput
  ) {
    const [updatedUser] = await db.updateAsAdmin(
      adminUid,
      s.users,
      data,
      eq(s.users.id, id)
    );
    return updatedUser;
  }

  static async deleteCaretaker(adminUid: string, id: string) {
    await db.deleteAsAdmin(adminUid, s.users, eq(s.users.id, id));
  }

  // New methods for caretaker-property relationship management
  static async assignCaretakerToProperty(
    adminUid: string,
    caretakerId: string,
    propertyId: string
  ) {
    const [result] = await db.insertAsAdmin(
      adminUid,
      s.caretakersOnProperties,
      {
        caretakerId,
        propertyId,
      }
    );
    return result;
  }

  static async removeCaretakerFromProperty(
    adminUid: string,
    caretakerId: string,
    propertyId: string
  ) {
    const result = await db.deleteAsAdmin(
      adminUid,
      s.caretakersOnProperties,
      and(
        eq(s.caretakersOnProperties.caretakerId, caretakerId),
        eq(s.caretakersOnProperties.propertyId, propertyId)
      )
    );
    return result;
  }

  static async checkCaretakerPropertyAssignment(
    caretakerId: string,
    propertyId: string
  ): Promise<boolean> {
    const [existing] = await db
      .select({ id: s.caretakersOnProperties.caretakerId })
      .from(s.caretakersOnProperties)
      .where(
        and(
          eq(s.caretakersOnProperties.caretakerId, caretakerId),
          eq(s.caretakersOnProperties.propertyId, propertyId)
        )
      )
      .limit(1);
    return !!existing;
  }
}