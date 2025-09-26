import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, and, like } from "@repo/db/drizzle-orm";

export interface CreateCityInput {
  city: string;
  weight?: number;
  featured?: boolean;
  stateId: string;
  slug?: string;
}

export interface UpdateCityInput {
  city?: string;
  weight?: number;
  featured?: boolean;
  stateId?: string;
  slug?: string;
}

export interface PaginateCitiesInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: string;
  orderBy?: string;
  sortorder?: "asc" | "desc";
  searchByStateId?: string;
}

export class CitiesService {
  static async getAllCities() {
    const result = await db
      .select()
      .from(s.cities)
      .leftJoin(s.states, eq(s.cities.stateId, s.states.id))
      .orderBy(desc(s.cities.weight), asc(s.cities.city))
      .execute();
    
    // ISSUE_PIYUSH: Temporarily slice result to 1-2 elements to test if large payloads cause build issues
    // return Array.isArray(result) ? result.slice(0, 1) : result;
    return result;
  }

  static async paginateCities(params: PaginateCitiesInput) {
    const {
      pageNumber,
      perPage,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
      searchByStateId,
    } = params;

    let query = db
      .select()
      .from(s.cities)
      .leftJoin(s.states, eq(s.cities.stateId, s.states.id))
      .$dynamic();

    if (searchByStateId) {
      query = query.where(eq(s.cities.stateId, searchByStateId));
    }

    if (searchKey && searchBy) {
      if (searchBy === "weight") {
        const weightValue = parseInt(searchKey);
        if (!isNaN(weightValue)) {
          query = query.where(eq(s.cities.weight, weightValue.toString()));
        }
      } else {
        const columnMap: Record<string, any> = {
          city: s.cities.city,
          state: s.states.state,
        };
        const searchColumn = columnMap[searchBy] || s.cities.city;
        query = query.where(like(searchColumn, `${searchKey}%`));
      }
    }

    if (orderBy) {
      const columnMap: Record<string, any> = {
        city: s.cities.city,
        weight: s.cities.weight,
        createdAt: s.cities.createdAt,
        updatedAt: s.cities.updatedAt,
      };
      const orderColumn = columnMap[orderBy] || s.cities.city;
      const orderDirection = sortorder === "asc" ? asc : desc;
      query = query.orderBy(orderDirection(orderColumn));
    }

    if (pageNumber && perPage) {
      const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
      query = query.limit(perPage).offset(offset);
    }

    return await query.execute();
  }

  static async getCityById(id: string) {
    const rows = await db
      .select()
      .from(s.cities)
      .leftJoin(s.states, eq(s.cities.stateId, s.states.id))
      .where(eq(s.cities.id, id))
      .limit(1)
      .execute();

    return rows.length > 0 ? rows[0] : null;
  }

  static async checkCityExists(city: string, stateId: string) {
    const existingCity = await db
      .select()
      .from(s.cities)
      .where(and(eq(s.cities.city, city), eq(s.cities.stateId, stateId)))
      .limit(1);

    return existingCity.length > 0;
  }

  static async createCity(adminUid: string, data: CreateCityInput) {
    const [result] = await db.insertAsAdmin(adminUid, s.cities, data);
    return result;
  }

  static async updateCity(adminUid: string, id: string, data: UpdateCityInput) {
    const result = await db.updateAsAdmin(
      adminUid,
      s.cities,
      { ...data, weight: data.weight?.toString() || "0" },
      eq(s.cities.id, id)
    );
    return result[0];
  }

  static async checkCityInUse(id: string) {
    const inUseArea = await db
      .select()
      .from(s.areas)
      .where(eq(s.areas.cityId, id))
      .limit(1)
      .execute();

    const inUseProp = await db
      .select()
      .from(s.properties)
      .where(eq(s.properties.cityId, id))
      .limit(1)
      .execute();

    return inUseArea.length > 0 || inUseProp.length > 0;
  }

  static async deleteCity(adminUid: string, id: string) {
    await db.deleteAsAdmin(adminUid, s.cities, eq(s.cities.id, id));
  }

  static async checkCityExistsById(id: string) {
    const existing = await db
      .select()
      .from(s.cities)
      .where(eq(s.cities.id, id))
      .limit(1)
      .execute();

    return existing.length > 0;
  }
}
