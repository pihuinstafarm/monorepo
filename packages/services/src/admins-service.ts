import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";

export interface CreateAdminInput {
  firstName: string;
  lastName?: string;
  email: string;
  phoneNumber: string;
  whatsappNumber?: string;
  gender: "Male" | "Female" | "Other";
  alternateContact?: string;
  addressDetails?: any;
}

export interface UpdateAdminInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  gender?: "Male" | "Female" | "Other";
  alternateContact?: string;
  addressDetails?: any;
}

export interface PaginateAdminInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: "firstName" | "email" | "phone";
  orderBy?: "firstName" | "email" | "phone" | "createdAt" | "updatedAt";
  sortorder?: "asc" | "desc";
}

export class AdminsService {
  async getAll() {
    return await db
      .select()
      .from(s.admins)
      .orderBy(desc(s.admins.createdAt))
      .execute();
  }

  async paginate(input: PaginateAdminInput) {
    const {
      pageNumber = 1,
      perPage = 5,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
    } = input;

    let baseQuery = db.select().from(s.admins).$dynamic();

    if (searchKey && searchBy) {
      const columnMap = {
        firstName: s.admins.firstName,
        email: s.admins.email,
        phone: s.admins.phoneNumber,
      };
      const searchColumn = columnMap[searchBy] || s.admins.firstName;
      baseQuery = baseQuery.where(like(searchColumn, `%${searchKey}%`));
    }

    if (orderBy) {
      const columnMap = {
        firstName: s.admins.firstName,
        email: s.admins.email,
        phone: s.admins.phoneNumber,
        createdAt: s.admins.createdAt,
        updatedAt: s.admins.updatedAt,
      };
      const orderColumn = columnMap[orderBy] || s.admins.createdAt;
      const orderDirection = sortorder === "asc" ? asc : desc;
      baseQuery = baseQuery.orderBy(orderDirection(orderColumn));
    }

    if (pageNumber && perPage) {
      const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
      baseQuery = baseQuery.limit(perPage).offset(offset);
    }

    return await baseQuery.execute();
  }

  async getById(id: string) {
    const [result] = await db
      .select()
      .from(s.admins)
      .where(eq(s.admins.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async create(adminId: string, data: CreateAdminInput) {
    const [result] = await db.insertAsAdmin(adminId, s.admins, data);
    return result;
  }

  async update(adminId: string, id: string, data: UpdateAdminInput) {
    const [result] = await db.updateAsAdmin(
      adminId,
      s.admins,
      data,
      eq(s.admins.id, id)
    );
    return result;
  }

  async delete(adminId: string, id: string) {
    await db.deleteAsAdmin(adminId, s.admins, eq(s.admins.id, id));
  }
}
