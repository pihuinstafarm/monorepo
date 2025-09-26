import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, and, like } from "@repo/db/drizzle-orm";

export interface CreateAreaInput {
  area: string;
  weight?: string;
  featured?: boolean;
  city_id: string;
  slug: string;
  faqs?: Array<{
    question: string;
    answer: string;
    weight: number;
    isActive: boolean;
  }>;
  meta?: {
    metaTitle?: string;
    metaDescription?: string;
    metaUrl?: string;
    metaImage?: string;
  };
}

export interface UpdateAreaInput {
  area?: string;
  weight?: string;
  city_id?: string;
  slug?: string;
  faqs?: Array<{
    question: string;
    answer: string;
    weight: number;
    isActive: boolean;
  }>;
  meta?: {
    metaTitle?: string;
    metaDescription?: string;
    metaUrl?: string;
    metaImage?: string;
  };
}

export interface PaginateAreaInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: string;
  orderBy?: string;
  sortorder?: "asc" | "desc";
  searchByStateId?: string;
  searchByCityId?: string;
}

export class AreasService {
  async getAll() {
    const result = await db
      .select()
      .from(s.areaDetailView)
      .orderBy(desc(s.areaDetailView.weight), asc(s.areaDetailView.area));
    
    // ISSUE_PIYUSH: Temporarily slice result to 1-2 elements to test if large payloads cause build issues
    // return Array.isArray(result) ? result.slice(0, 1) : result;
    return result;
  }

  async paginate(input: PaginateAreaInput) {
    const {
      pageNumber,
      perPage,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
      searchByStateId,
      searchByCityId,
    } = input;

    let query = db.select().from(s.areaDetailView).$dynamic();

    if (searchByStateId) {
      query = query.where(eq(s.areaDetailView.stateId, searchByStateId));
    }

    if (searchByCityId) {
      query = query.where(eq(s.areaDetailView.cityId, searchByCityId));
    }

    if (searchKey && searchBy) {
      if (searchBy === "weight") {
        const weightValue = parseInt(searchKey);
        if (!isNaN(weightValue)) {
          query = query.where(
            eq(s.areaDetailView.weight, weightValue.toString())
          );
        }
      } else {
        const columnMap: Record<string, any> = {
          area: s.areaDetailView.area,
          state_name: s.areaDetailView.state,
          city_name: s.areaDetailView.city,
          slug: s.areaDetailView.slug,
        };
        const searchColumn = columnMap[searchBy] || s.areaDetailView.area;
        
        // Use exact match for slug searches, LIKE for others
        if (searchBy === "slug") {
          query = query.where(eq(searchColumn, searchKey));
        } else {
          query = query.where(like(searchColumn, `${searchKey}%`));
        }
      }
    }

    if (orderBy) {
      const columnMap: Record<string, any> = {
        area: s.areaDetailView.area,
        weight: s.areaDetailView.weight,
        created_at: s.areaDetailView.createdAt,
        updated_at: s.areaDetailView.updatedAt,
      };
      const orderColumn = columnMap[orderBy] || s.areaDetailView.area;
      const orderDirection = sortorder === "asc" ? asc : desc;
      query = query.orderBy(orderDirection(orderColumn));
    }

    if (perPage && pageNumber) {
      const offset = (pageNumber - 1) * perPage;
      query = query.limit(perPage).offset(offset);
    }

    const result = await query.execute();
    
    // ISSUE_PIYUSH: Temporarily slice result to 1-2 elements to test if large payloads cause build issues
    // return Array.isArray(result) ? result.slice(0, 1) : result;
    return result;
  }

  async getById(id: string) {
    const [result] = await db
      .select()
      .from(s.areaDetailView)
      .where(eq(s.areaDetailView.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async checkExisting(area: string, cityId: string) {
    const [existingArea] = await db
      .select()
      .from(s.areas)
      .where(and(eq(s.areas.area, area), eq(s.areas.cityId, cityId)))
      .limit(1);
    return existingArea;
  }

  async create(adminId: string, data: CreateAreaInput) {
    const createData: any = {
      area: data.area,
      weight: data.weight || "0",
      featured: data.featured || false,
      slug: data.slug,
      cityId: data.city_id,
      faqs: data.faqs || [],
      meta: data.meta || {},
    };

    const [result] = await db.insertAsAdmin(adminId, s.areas, createData);
    return result;
  }

  async update(adminId: string, id: string, data: UpdateAreaInput) {
    const updateData: any = { ...data };
    if (data.city_id) {
      updateData.cityId = data.city_id;
      delete updateData.city_id;
    }

    const [result] = await db.updateAsAdmin(
      adminId,
      s.areas,
      updateData,
      eq(s.areas.id, id)
    );
    return result;
  }

  async delete(adminId: string, id: string) {
    await db.deleteAsAdmin(adminId, s.areas, eq(s.areas.id, id));
  }
}
