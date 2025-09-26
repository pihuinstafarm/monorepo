import { db } from "@repo/db/db";
import * as s from "@repo/db/schema";
import { eq, desc, asc, like, sql } from "@repo/db/drizzle-orm";

// CMS Interfaces
export interface CreateCmsInput {
  title: string;
  heading: string;
  subHeading?: string | null;
  content: string;
  isActive: boolean;
  slug: string;
  meta: {
    metaTitle: string;
    metaDescription: string;
    metaUrl: string;
    metaImage: string;
  };
}

export interface UpdateCmsInput {
  title?: string;
  heading?: string;
  subHeading?: string | null;
  content?: string;
  isActive?: boolean;
  slug?: string;
  meta?: {
    metaTitle: string;
    metaDescription: string;
    metaUrl: string;
    metaImage: string;
  };
}

// Carousel Interfaces
export interface CreateCarouselInput {
  heading: string;
  subHeading?: string | null;
  weight?: number;
  slug?: string | null;
}

export interface UpdateCarouselInput {
  heading?: string;
  subHeading?: string | null;
  weight?: number;
  slug?: string | null;
}

export interface CreatePhotoInput {
  photoUrl: string;
}

export interface CreateCarouselPhotoInput {
  carouselId: string;
  photoId: string;
  key: 'desktop_banner' | 'mobile_banner';
}

// Tags Interfaces
export interface CreateTagInput {
  name: string;
  color?: string | null;
}

export interface UpdateTagInput {
  name?: string;
  color?: string | null;
}

export interface PaginateInput {
  pageNumber?: number;
  perPage?: number;
  searchKey?: string;
  searchBy?: string;
  orderBy?: string;
  sortorder?: "asc" | "desc";
}

export class InstafarmsSettingsService {
  // CMS Methods
  async getAllCms() {
    return await db
      .select()
      .from(s.cms)
      .orderBy(desc(s.cms.createdAt))
      .execute();
  }

  async getCmsById(id: string) {
    const [result] = await db
      .select()
      .from(s.cms)
      .where(eq(s.cms.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async createCms(adminId: string, data: CreateCmsInput) {
    const result = await db.insertAsAdmin(adminId, s.cms, data);
    return result;
  }

  async updateCms(adminId: string, id: string, data: UpdateCmsInput) {
    const result = await db.updateAsAdmin(
      adminId,
      s.cms,
      data,
      eq(s.cms.id, id)
    );
    return result;
  }

  async deleteCms(adminId: string, id: string) {
    const result = await db.deleteAsAdmin(adminId, s.cms, eq(s.cms.id, id));
    return result;
  }

  // Carousel Methods
  async getAllCarousel() {
    return await db
      .select()
      .from(s.carousel)
      .orderBy(desc(s.carousel.createdAt))
      .execute();
  }

  async getCarouselById(id: string) {
    const [result] = await db
      .select()
      .from(s.carousel)
      .where(eq(s.carousel.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async createCarousel(adminId: string, data: CreateCarouselInput) {
    const [result] = await db.insertAsAdmin(adminId, s.carousel, data);
    return result;
  }

  async updateCarousel(adminId: string, id: string, data: UpdateCarouselInput) {
    const result = await db.updateAsAdmin(
      adminId,
      s.carousel,
      data,
      eq(s.carousel.id, id)
    );
    return result;
  }

  async deleteCarousel(adminId: string, id: string) {
    const result = await db.deleteAsAdmin(adminId, s.carousel, eq(s.carousel.id, id));
    return result;
  }

  // Photo Methods
  async createPhoto(adminId: string, data: CreatePhotoInput) {
    const [result] = await db.insertAsAdmin(adminId, s.photos, data);
    return result;
  }

  async deletePhoto(adminId: string, photoId: string) {
    const result = await db.deleteAsAdmin(adminId, s.photos, eq(s.photos.id, photoId));
    return result;
  }

  // Carousel Photo Methods
  async createCarouselPhoto(adminId: string, data: CreateCarouselPhotoInput) {
    const [result] = await db.insertAsAdmin(adminId, s.carouselPhotos, data);
    return result;
  }

  async getCarouselPhotoByKey(carouselId: string, imageKey: 'desktop_banner' | 'mobile_banner') {
    const result = await db
      .select({ 
        photoId: s.carouselPhotos.photoId,
        photoUrl: s.photos.photoUrl
      })
      .from(s.carouselPhotos)
      .leftJoin(s.photos, eq(s.carouselPhotos.photoId, s.photos.id))
      .where(
        sql`${s.carouselPhotos.carouselId} = ${carouselId} AND ${s.carouselPhotos.key} = ${imageKey}`
      )
      .execute();
    return result;
  }

  async deleteCarouselPhoto(adminId: string, photoId: string) {
    const result = await db.deleteAsAdmin(
      adminId, 
      s.carouselPhotos, 
      sql`${s.carouselPhotos.photoId} = ${photoId}`
    );
    return result;
  }

  // Tags Methods
  async getAllTags() {
    return await db
      .select()
      .from(s.tags)
      .orderBy(desc(s.tags.createdAt))
      .execute();
  }

  async paginateTags(input: PaginateInput) {
    const {
      pageNumber = 1,
      perPage = 5,
      searchKey,
      searchBy,
      orderBy,
      sortorder = "desc",
    } = input;

    let baseQuery = db.select().from(s.tags).$dynamic();

    if (searchKey && searchBy) {
      const columnMap = {
        name: s.tags.name,
        color: s.tags.color,
      };
      const searchColumn = columnMap[searchBy as keyof typeof columnMap] || s.tags.name;
      baseQuery = baseQuery.where(like(searchColumn, `%${searchKey}%`));
    }

    if (orderBy) {
      const columnMap = {
        name: s.tags.name,
        color: s.tags.color,
        createdAt: s.tags.createdAt,
        updatedAt: s.tags.updatedAt,
      };
      const orderColumn = columnMap[orderBy as keyof typeof columnMap] || s.tags.createdAt;
      const orderDirection = sortorder === "asc" ? asc : desc;
      baseQuery = baseQuery.orderBy(orderDirection(orderColumn));
    }

    if (pageNumber && perPage) {
      const offset = pageNumber > 1 ? (pageNumber - 1) * perPage : 0;
      baseQuery = baseQuery.limit(perPage).offset(offset);
    }

    return await baseQuery.execute();
  }

  async getTagById(id: string) {
    const [result] = await db
      .select()
      .from(s.tags)
      .where(eq(s.tags.id, id))
      .limit(1)
      .execute();
    return result;
  }

  async createTag(adminId: string, data: CreateTagInput) {
    const [result] = await db.insertAsAdmin(adminId, s.tags, data);
    return result;
  }

  async updateTag(adminId: string, id: string, data: UpdateTagInput) {
    const result = await db.updateAsAdmin(
      adminId,
      s.tags,
      data,
      eq(s.tags.id, id)
    );
    return result;
  }

  async deleteTag(adminId: string, id: string) {
    const result = await db.deleteAsAdmin(adminId, s.tags, eq(s.tags.id, id));
    return result;
  }
}