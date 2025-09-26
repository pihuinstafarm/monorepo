import { db } from "@repo/db/db";
import { singlePages } from "@repo/db/schema";
import { eq, or } from "@repo/db/drizzle-orm";

export class MetadataService {
  static async getAllPagesMetadata() {
    return await db.select().from(singlePages).execute();
  }

  static async getPageMetadataById(idOrOldId: string) {
    const [page] = await db
      .select()
      .from(singlePages)
      .where(
        or(
          // eq(singlePages.id, idOrOldId),
          eq(singlePages.oldId, idOrOldId),
          eq(singlePages.oldFaqId, idOrOldId)
        )
      )
      .limit(1)
      .execute();

    return page || null;
  }
}
