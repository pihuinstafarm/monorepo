import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";

export type AmenityActivityType = "amenities" | "activities";

export interface CreateAmenityActivityInput {
  name: string;
  icon: string;
  weight?: number;
  isPaid?: boolean;
  isUSP?: boolean;
}

export interface UpdateAmenityActivityInput {
  name?: string;
  icon?: string;
  weight?: number;
  isPaid?: boolean;
  isUSP?: boolean;
}

export interface PaginateAmenityActivityInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: string;
  orderBy?: "name" | "icon" | "createdAt" | "updatedAt";
  sortorder?: "asc" | "desc";
}

export class AmenitiesService {
  private getTableAndFields(type: AmenityActivityType) {
    if (type === "activities") {
      return {
        table: s.activities,
        name: s.activities.name,
        orderByMap: {
          name: s.activities.name,
          icon: s.activities.icon,
          createdAt: s.activities.createdAt,
          updatedAt: s.activities.updatedAt,
        },
      };
    } else {
      return {
        table: s.amenities,
        name: s.amenities.name,
        orderByMap: {
          name: s.amenities.name,
          icon: s.amenities.icon,
          createdAt: s.amenities.createdAt,
          updatedAt: s.amenities.updatedAt,
        },
      };
    }
  }

  async getAll(type: AmenityActivityType) {
    const { table, name } = this.getTableAndFields(type);
    return await db.select().from(table).orderBy(asc(name));
  }

  async paginate(
    type: AmenityActivityType,
    input: PaginateAmenityActivityInput
  ) {
    const {
      pageNumber,
      perPage,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
    } = input;

    const { table, name, orderByMap } = this.getTableAndFields(type);
    let query = db.select().from(table).$dynamic();

    if (searchKey && searchBy === "name") {
      const searchCondition = like(name, `%${searchKey}%`);
      query = query.where(searchCondition);
    }

    if (orderBy) {
      const orderColumn = orderByMap[orderBy] || name;
      const orderDirection = sortorder === "asc" ? asc : desc;
      query = query.orderBy(orderDirection(orderColumn));
    }

    if (pageNumber && perPage) {
      const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
      query = query.limit(perPage).offset(offset);
    }

    return await query.execute();
  }

  async getById(type: AmenityActivityType, id: string) {
    const { table } = this.getTableAndFields(type);
    const [result] = await db
      .select()
      .from(table)
      .where(eq(table.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async create(
    type: AmenityActivityType,
    adminId: string,
    data: CreateAmenityActivityInput
  ) {
    const { table } = this.getTableAndFields(type);
    const [result] = await db.insertAsAdmin(adminId, table, data);
    return result;
  }

  async update(
    type: AmenityActivityType,
    adminId: string,
    id: string,
    data: UpdateAmenityActivityInput
  ) {
    const { table } = this.getTableAndFields(type);
    const [result] = await db.updateAsAdmin(
      adminId,
      table,
      data,
      eq(table.id, id)
    );
    return result;
  }

  async delete(type: AmenityActivityType, adminId: string, id: string) {
    const { table } = this.getTableAndFields(type);
    await db.deleteAsAdmin(adminId, table, eq(table.id, id));
  }
}
