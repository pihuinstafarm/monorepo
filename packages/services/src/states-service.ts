import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like } from "@repo/db/drizzle-orm";

export interface CreateStateInput {
  state: string;
  weight?: number;
  featured?: boolean;
  slug?: string;
}

export interface UpdateStateInput {
  state?: string;
  weight?: number;
  featured?: boolean;
  slug?: string;
}

export interface PaginateStatesInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: string;
  orderBy?: string;
  sortorder?: "asc" | "desc";
  LastDocument?: any;
  attributes?: string;
}

const getSlug = (str: string): string => {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export class StatesService {
  static async getAllStates() {
    const result = await db
      .select()
      .from(s.states)
      .orderBy(desc(s.states.weight), asc(s.states.state));
    
    // ISSUE_PIYUSH: Temporarily slice result to 1-2 elements to test if large payloads cause build issues
    // return Array.isArray(result) ? result.slice(0, 1) : result;
    return result;
  }

  static async paginateStates(params: PaginateStatesInput) {
    const {
      pageNumber = 1,
      perPage = 5,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
    } = params;

    let query = db.select().from(s.states).$dynamic();

    if (searchKey && searchBy) {
      if (searchBy === "weight") {
        const weightValue = parseInt(searchKey);
        if (!isNaN(weightValue)) {
          query = query.where(eq(s.states.weight, weightValue.toString()));
        }
      } else {
        const columnMap: Record<string, any> = {
          state: s.states.state,
        };
        const searchColumn = columnMap[searchBy] || s.states.state;
        query = query.where(like(searchColumn, `${searchKey}%`));
      }
    }

    if (orderBy) {
      const columnMap: Record<string, any> = {
        state: s.states.state,
        weight: s.states.weight,
        created_at: s.states.createdAt,
        updated_at: s.states.updatedAt,
      };
      const orderColumn = columnMap[orderBy] || s.states.state;
      const orderDirection = sortorder === "asc" ? asc : desc;
      query = query.orderBy(orderDirection(orderColumn));
    }

    const offset = (pageNumber - 1) * perPage;
    query = query.limit(perPage).offset(offset);

    return await query;
  }

  static async getStateById(id: string) {
    const [result] = await db
      .select()
      .from(s.states)
      .where(eq(s.states.id, id))
      .limit(1);

    return result || null;
  }

  static async createState(adminUid: string, data: CreateStateInput) {
    const insertData = {
      state: data.state,
      weight: data.weight?.toString() || "0",
      slug: data.slug || getSlug(data.state),
      featured: data.featured || false,
    };

    const [newState] = await db.insertAsAdmin(adminUid, s.states, insertData);
    return newState;
  }

  static async updateState(
    adminUid: string,
    id: string,
    data: UpdateStateInput
  ) {
    const updateData: any = {};

    if (data.state !== undefined) updateData.state = data.state;
    if (data.featured !== undefined) updateData.featured = data.featured;
    if (data.weight !== undefined) updateData.weight = data.weight.toString();
    if (data.slug !== undefined) updateData.slug = data.slug;

    const [updatedState] = await db.updateAsAdmin(
      adminUid,
      s.states,
      updateData,
      eq(s.states.id, id)
    );
    return updatedState;
  }

  static async deleteState(adminUid: string, id: string) {
    await db.deleteAsAdmin(adminUid, s.states, eq(s.states.id, id));
  }
}
