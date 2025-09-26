import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
import { sql } from "drizzle-orm";

const pool: Pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

async function checkPhotosStatus() {
  try {
    console.log("🔍 Checking photos table status...");
    
    // Check photos count
    const photosCount = await db.select({ count: sql<number>`count(*)` }).from(schema.photos);
    console.log(`📸 Total photos in database: ${photosCount[0]?.count || 0}`);
    
    // Check property photos count
    const propertyPhotosCount = await db.select({ count: sql<number>`count(*)` }).from(schema.propertyPhotos);
    console.log(`🏠📸 Total property photo relationships: ${propertyPhotosCount[0]?.count || 0}`);
    
    // Check if we have any photos at all
    if ((photosCount[0]?.count || 0) === 0) {
      console.log("⚠️  WARNING: Photos table is empty! Data may have been deleted.");
    } else {
      console.log("✅ Photos table still has data.");
    }
    
    // Show sample photos if any exist
    if ((photosCount[0]?.count || 0) > 0) {
      const samplePhotos = await db.select().from(schema.photos).limit(3);
      console.log("\n📸 Sample photos:");
      samplePhotos.forEach((photo, index) => {
        console.log(`  ${index + 1}. ID: ${photo.id}, URL: ${photo.photoUrl.substring(0, 50)}...`);
      });
    }
    
  } catch (error) {
    console.error("❌ Error checking photos status:", error);
  } finally {
    await pool.end();
  }
}

checkPhotosStatus(); 