import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, and } from "@repo/db/drizzle-orm";

export interface CreateCollectionInput {
  name: string;
  description?: string | null;
  heading?: string | null;
  slug?: string | null;
  weight?: number;
  hpc?: number | null;
  logo?: string | null;
  altText?: string | null;
  isActive?: boolean;
  meta?: {
    metaTitle?: string;
    metaDescription?: string;
    metaUrl?: string;
    metaImage?: string;
  };
  faqs?: any[];
  info?: any[];
  propertyIds?: string[];
}

export interface UpdateCollectionInput {
  name?: string;
  description?: string | null;
  heading?: string | null;
  slug?: string | null;
  weight?: number;
  hpc?: number | null;
  logo?: string | null;
  altText?: string | null;
  isActive?: boolean;
  meta?: {
    metaTitle?: string;
    metaDescription?: string;
    metaUrl?: string;
    metaImage?: string;
  } | null;
  faqs?: any[];
  info?: any[];
  propertyIds?: string[];
}

export interface PaginateCollectionInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: "name" | "slug" | "description";
  orderBy?: "name" | "slug" | "weight" | "createdAt" | "updatedAt";
  sortorder?: "asc" | "desc";
  isActive?: boolean;
}

export interface CollectionWithProperties {
  id: string;
  name: string;
  description?: string | null;
  heading?: string | null;
  slug?: string | null;
  weight: number;
  hpc?: number | null;
  logo?: string | null;
  altText?: string | null;
  isActive: boolean;
  meta?: any;
  faqs?: any[];
  info?: any[];
  createdAt: Date | string;
  updatedAt: Date | string;
  propertyIds: string[];
  adminCreatedBy?: string;
  adminUpdatedBy?: string;
}

export class CollectionService {
  private getOrderByMap() {
    return {
      name: s.collections.name,
      slug: s.collections.slug,
      weight: s.collections.weight,
      createdAt: s.collections.createdAt,
      updatedAt: s.collections.updatedAt,
    };
  }

  private getSearchFieldMap() {
    return {
      name: s.collections.name,
      slug: s.collections.slug,
      description: s.collections.description,
    };
  }

  async getAll(isActiveOnly = false) {
    let query = db.select().from(s.collections).$dynamic();
    
    if (isActiveOnly) {
      query = query.where(eq(s.collections.isActive, true));
    }
    
    return await query.orderBy(asc(s.collections.weight), asc(s.collections.name));
  }

  async paginate(input: PaginateCollectionInput) {
    const {
      pageNumber,
      perPage,
      searchKey,
      searchBy = "name",
      orderBy = "weight",
      sortorder = "asc",
      isActive,
    } = input;

    const orderByMap = this.getOrderByMap();
    const searchFieldMap = this.getSearchFieldMap();
    
    let query = db.select().from(s.collections).$dynamic();

    // Apply filters
    const conditions = [];
    
    if (searchKey && searchBy) {
      const searchField = searchFieldMap[searchBy];
      if (searchField) {
        conditions.push(like(searchField, `%${searchKey}%`));
      }
    }

    if (isActive !== undefined) {
      conditions.push(eq(s.collections.isActive, isActive));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply ordering
    if (orderBy) {
      const orderColumn = orderByMap[orderBy] || s.collections.weight;
      const orderDirection = sortorder === "asc" ? asc : desc;
      query = query.orderBy(orderDirection(orderColumn));
    }

    // Apply pagination
    if (pageNumber && perPage) {
      const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
      query = query.limit(perPage).offset(offset);
    }

    return await query.execute();
  }

  async getById(id: string): Promise<CollectionWithProperties | null> {
    const [collection] = await db
      .select()
      .from(s.collections)
      .where(eq(s.collections.id, id))
      .limit(1);

    if (!collection) {
      return null;
    }

    // Get associated property IDs
    const propertyRelations = await db
      .select({ propertyId: s.collectionProperties.propertyId })
      .from(s.collectionProperties)
      .where(eq(s.collectionProperties.collectionId, id));

    const propertyIds = propertyRelations.map(rel => rel.propertyId);

    return {
      ...collection,
      faqs: collection.faqs || [],
      info: collection.info || [],
      propertyIds,
    };
  }

  async getBySlug(slug: string): Promise<CollectionWithProperties | null> {
    const [collection] = await db
      .select()
      .from(s.collections)
      .where(and(eq(s.collections.slug, slug), eq(s.collections.isActive, true)))
      .limit(1);

    if (!collection) {
      return null;
    }

    // Get associated property IDs
    const propertyRelations = await db
      .select({ propertyId: s.collectionProperties.propertyId })
      .from(s.collectionProperties)
      .where(eq(s.collectionProperties.collectionId, collection.id));

    const propertyIds = propertyRelations.map(rel => rel.propertyId);

    return {
      ...collection,
      faqs: collection.faqs || [],
      info: collection.info || [],
      propertyIds,
    };
  }

  async create(adminId: string, data: CreateCollectionInput) {
    const { propertyIds, meta, ...collectionData } = data;

    // Prepare meta object
    const metaData = meta && Object.keys(meta).length > 0 ? meta : null;

    const insertData = {
      ...collectionData,
      weight: data.weight || 0,
      isActive: data.isActive ?? true,
      faqs: data.faqs || [],
      info: data.info || [],
      meta: metaData,
    };

    // Create collection
    const [newCollection] = await db.insertAsAdmin(adminId, s.collections, insertData);

    if (!newCollection) {
      throw new Error("Failed to create collection");
    }

    // Add property relationships if any properties were selected
    if (propertyIds && propertyIds.length > 0) {
      const propertyRelations = propertyIds.map(propertyId => ({
        collectionId: newCollection.id,
        propertyId: propertyId,
      }));

      await db.insertAsAdmin(adminId, s.collectionProperties, propertyRelations);
    }

    return newCollection;
  }

  async update(adminId: string, id: string, data: UpdateCollectionInput) {
    const { propertyIds, meta, ...collectionData } = data;

    // Prepare meta object
    const metaData = meta && Object.keys(meta).length > 0 ? meta : null;

    const updateData = {
      ...collectionData,
      meta: metaData,
    };

    // Update collection
    const [updatedCollection] = await db.updateAsAdmin(
      adminId,
      s.collections,
      updateData,
      eq(s.collections.id, id)
    );

    if (!updatedCollection) {
      throw new Error("Collection not found");
    }

    // Update property relationships
    // First, delete all existing property relationships for this collection
    await db.deleteAsAdmin(
      adminId,
      s.collectionProperties,
      eq(s.collectionProperties.collectionId, id)
    );

    // Then, add the new property relationships if any
    if (propertyIds && propertyIds.length > 0) {
      const propertyRelations = propertyIds.map(propertyId => ({
        collectionId: id,
        propertyId: propertyId,
      }));

      await db.insertAsAdmin(adminId, s.collectionProperties, propertyRelations);
    }

    return updatedCollection;
  }

  async delete(adminId: string, id: string) {
    // Delete the collection (property relationships will be deleted automatically due to cascade)
    const [deletedCollection] = await db.deleteAsAdmin(
      adminId,
      s.collections,
      eq(s.collections.id, id)
    );

    if (!deletedCollection) {
      throw new Error("Collection not found");
    }

    return deletedCollection;
  }

  async exists(field: "name" | "slug", value: string, excludeId?: string) {
    const fieldMap = {
      name: s.collections.name,
      slug: s.collections.slug,
    };

    const fieldColumn = fieldMap[field];
    let conditions = [eq(fieldColumn, value)];

    if (excludeId) {
      conditions.push(eq(s.collections.id, excludeId));
    }

    const [existing] = await db
      .select({ id: s.collections.id })
      .from(s.collections)
      .where(excludeId ? and(eq(fieldColumn, value), eq(s.collections.id, excludeId)) : eq(fieldColumn, value))
      .limit(1);

    return !!existing;
  }

  async getCollectionsWithPropertyCount() {
    return await db
      .select({
        id: s.collections.id,
        name: s.collections.name,
        slug: s.collections.slug,
        weight: s.collections.weight,
        isActive: s.collections.isActive,
        propertyCount: db.$count(s.collectionProperties, eq(s.collectionProperties.collectionId, s.collections.id)),
      })
      .from(s.collections)
      .leftJoin(s.collectionProperties, eq(s.collections.id, s.collectionProperties.collectionId))
      .groupBy(s.collections.id)
      .orderBy(asc(s.collections.weight), asc(s.collections.name));
  }

  async getActiveCollectionsWithProperties() {
    const activeCollections = await db
      .select()
      .from(s.collections)
      .where(eq(s.collections.isActive, true))
      .orderBy(asc(s.collections.weight), asc(s.collections.name));

    const collectionsWithProperties = await Promise.all(
      activeCollections.map(async (collection) => {
        const propertyRelations = await db
          .select({ propertyId: s.collectionProperties.propertyId })
          .from(s.collectionProperties)
          .where(eq(s.collectionProperties.collectionId, collection.id));

        const propertyIds = propertyRelations.map(rel => rel.propertyId);

        return {
          ...collection,
          faqs: collection.faqs || [],
          info: collection.info || [],
          propertyIds,
        };
      })
    );

    return collectionsWithProperties;
  }
}