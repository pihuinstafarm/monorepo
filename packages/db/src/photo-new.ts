import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
import { sql } from "drizzle-orm";
import fs from "fs";
import path from "path";
import { errorLogger } from "./errors.ts";

// ===============================
// TYPE DEFINITIONS
// ===============================

interface PhotoData {
  id: string;
  photoUrl: string;
  rawUrl?: string;
  listingUrl?: string;
  altText?: string;
  caption?: string;
  isFeatured: boolean;
  isCover: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
}

interface PropertyPhotoData {
  propertyId: string;
  photoId: string;
  key: string;
  createdAt: string;
  updatedAt: string;
  adminCreatedBy: string;
  adminUpdatedBy: string;
}

interface FailedItem {
  id: string | number;
  error: string;
  item: any;
}

interface InsertResult {
  tableName: string;
  recordsInserted: number;
  recordsFailed: number;
  success: boolean;
  error?: string;
  failedItems?: FailedItem[];
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

async function isFileExist(filePath: string): Promise<boolean> {
  return fs.existsSync(filePath);
}

async function readData<T = any[]>(filePath: string): Promise<T> {
  if (await isFileExist(filePath)) {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(fileContent) as T;
  }
  throw new Error(`${filePath} does not exist.`);
}

// Helper function to extract ID from an item
function getItemId(item: any): string | number {
  return item.id || item.Id || item.ID || item._id || item.uuid || item.key || 'unknown';
}

// ===============================
// DATABASE CONFIGURATION
// ===============================

const pool: Pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

// ===============================
// DATA FILE PATHS
// ===============================

const PHOTO_NEW_DIR: string = "./src/photo-new/extracted";

const dataFiles = {
  photos: path.join(PHOTO_NEW_DIR, "photos.json"),
  propertyPhotos: path.join(PHOTO_NEW_DIR, "propertyPhotos.json"),
};

// ===============================
// INSERT FUNCTIONS (NO DELETION)
// ===============================

/**
 * Insert new photos data - NO DELETION, just insert
 */
async function insertPhotos(): Promise<InsertResult> {
  console.log("📸 Inserting new photos data...");
  
  try {
    const photosData: PhotoData[] = await readData<PhotoData[]>(dataFiles.photos);
    
    if (!photosData || !Array.isArray(photosData) || photosData.length === 0) {
      console.log("⚠️  No photos data found or file is empty");
      console.log("..........................................");
      
      return {
        tableName: "photos",
        recordsInserted: 0,
        recordsFailed: 0,
        success: true
      };
    }

    let recordsInserted = 0;
    let recordsFailed = 0;
    const failedItems: FailedItem[] = [];

    // Insert new photos in batches
    const batchSize = 100;
    for (let i = 0; i < photosData.length; i += batchSize) {
      const batch = photosData.slice(i, i + batchSize);
      
      try {
        await db.insert(schema.photos).values(batch);
        recordsInserted += batch.length;
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}: Inserted ${batch.length} photos`);
      } catch (batchError) {
        console.log(`⚠️  Batch ${Math.floor(i / batchSize) + 1} failed, trying individual items...`);
        
        // If batch fails, try inserting items individually
        for (const item of batch) {
          try {
            await db.insert(schema.photos).values([item]);
            recordsInserted++;
          } catch (itemError) {
            recordsFailed++;
            const itemId = getItemId(item);
            const errorMessage = itemError instanceof Error ? itemError.message : String(itemError);
            
            errorLogger.logError("photos", itemId, errorMessage, item);
            
            failedItems.push({
              id: itemId,
              error: errorMessage,
              item: item
            });
          }
        }
      }
    }
    
    // Log summary for photos
    if (recordsFailed > 0) {
      console.log(`⚠️  Photos: ${recordsInserted} inserted, ${recordsFailed} failed`);
      console.log(`❌ Failed IDs: ${failedItems.map(f => f.id).join(', ')}`);
    } else {
      console.log(`✅ Inserted all ${recordsInserted} photos`);
    }
    
    console.log("..........................................");
    
    return {
      tableName: "photos",
      recordsInserted,
      recordsFailed,
      success: recordsFailed === 0,
      failedItems: failedItems.length > 0 ? failedItems : undefined
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Error inserting photos: ${errorMessage}`);
    
    errorLogger.logError("photos", 'TABLE_ERROR', errorMessage, { tableName: "photos", filePath: dataFiles.photos });
    
    console.log("..........................................");
    
    return {
      tableName: "photos",
      recordsInserted: 0,
      recordsFailed: 0,
      success: false,
      error: errorMessage
    };
  }
}

/**
 * Insert new property photos data - NO DELETION, just insert
 */
async function insertPropertyPhotos(): Promise<InsertResult> {
  console.log("🏠📸 Inserting new property photos data...");
  
  try {
    const propertyPhotosData: PropertyPhotoData[] = await readData<PropertyPhotoData[]>(dataFiles.propertyPhotos);
    
    if (!propertyPhotosData || !Array.isArray(propertyPhotosData) || propertyPhotosData.length === 0) {
      console.log("⚠️  No property photos data found or file is empty");
      console.log("..........................................");
      
      return {
        tableName: "propertyPhotos",
        recordsInserted: 0,
        recordsFailed: 0,
        success: true
      };
    }

    let recordsInserted = 0;
    let recordsFailed = 0;
    const failedItems: FailedItem[] = [];

    // Insert new property photos in batches
    const batchSize = 100;
    for (let i = 0; i < propertyPhotosData.length; i += batchSize) {
      const batch = propertyPhotosData.slice(i, i + batchSize);
      
      try {
        await db.insert(schema.propertyPhotos).values(batch);
        recordsInserted += batch.length;
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}: Inserted ${batch.length} property photos`);
      } catch (batchError) {
        console.log(`⚠️  Batch ${Math.floor(i / batchSize) + 1} failed, trying individual items...`);
        
        // If batch fails, try inserting items individually
        for (const item of batch) {
          try {
            await db.insert(schema.propertyPhotos).values([item]);
            recordsInserted++;
          } catch (itemError) {
            recordsFailed++;
            const itemId = `${item.propertyId}-${item.photoId}`;
            const errorMessage = itemError instanceof Error ? itemError.message : String(itemError);
            
            errorLogger.logError("propertyPhotos", itemId, errorMessage, item);
            
            failedItems.push({
              id: itemId,
              error: errorMessage,
              item: item
            });
          }
        }
      }
    }
    
    // Log summary for property photos
    if (recordsFailed > 0) {
      console.log(`⚠️  Property Photos: ${recordsInserted} inserted, ${recordsFailed} failed`);
      console.log(`❌ Failed IDs: ${failedItems.map(f => f.id).join(', ')}`);
    } else {
      console.log(`✅ Inserted all ${recordsInserted} property photos`);
    }
    
    console.log("..........................................");
    
    return {
      tableName: "propertyPhotos",
      recordsInserted,
      recordsFailed,
      success: recordsFailed === 0,
      failedItems: failedItems.length > 0 ? failedItems : undefined
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Error inserting property photos: ${errorMessage}`);
    
    errorLogger.logError("propertyPhotos", 'TABLE_ERROR', errorMessage, { tableName: "propertyPhotos", filePath: dataFiles.propertyPhotos });
    
    console.log("..........................................");
    
    return {
      tableName: "propertyPhotos",
      recordsInserted: 0,
      recordsFailed: 0,
      success: false,
      error: errorMessage
    };
  }
}

// ===============================
// INSERT SUMMARY FUNCTION
// ===============================

function printInsertSummary(results: InsertResult[]): void {
  console.log("\n" + "=".repeat(60));
  console.log("📊 INSERT SUMMARY");
  console.log("=".repeat(60));
  
  const successful = results.filter(r => r.success && r.recordsFailed === 0);
  const partialSuccess = results.filter(r => r.success && r.recordsInserted > 0 && r.recordsFailed > 0);
  const failed = results.filter(r => !r.success);
  const totalRecordsInserted = results.reduce((sum, r) => sum + r.recordsInserted, 0);
  const totalRecordsFailed = results.reduce((sum, r) => sum + r.recordsFailed, 0);
  
  console.log(`✅ Fully successful: ${successful.length}/${results.length} tables`);
  console.log(`⚠️  Partially successful: ${partialSuccess.length}/${results.length} tables`);
  console.log(`❌ Failed: ${failed.length}/${results.length} tables`);
  console.log(`📝 Total records inserted: ${totalRecordsInserted}`);
  console.log(`💥 Total records failed: ${totalRecordsFailed}`);
  
  if (partialSuccess.length > 0) {
    console.log("\n⚠️  PARTIAL FAILURES:");
    partialSuccess.forEach(r => {
      console.log(`• ${r.tableName}: ${r.recordsInserted} inserted, ${r.recordsFailed} failed`);
      if (r.failedItems && r.failedItems.length > 0) {
        const failedIds = r.failedItems.slice(0, 10).map(f => f.id);
        const moreCount = r.failedItems.length - 10;
        console.log(`  Failed IDs: ${failedIds.join(', ')}${moreCount > 0 ? ` and ${moreCount} more...` : ''}`);
      }
    });
  }
  
  if (failed.length > 0) {
    console.log("\n❌ COMPLETE FAILURES:");
    failed.forEach(f => {
      console.log(`   • ${f.tableName}: ${f.error}`);
    });
  }
  
  console.log("=".repeat(60));
  
  // Print error logger summary
  errorLogger.printErrorSummary();
}

// ===============================
// MAIN INSERT FUNCTION
// ===============================

export const main = async (): Promise<void> => {
  const startTime: number = Date.now();
  const insertResults: InsertResult[] = [];
  
  try {
    // Clear error file at the start
    console.log("🧹 Initializing error logging...");
    errorLogger.clearErrorFile();
    
    console.log("📸 Starting photo data insertion...");
    console.log("=".repeat(60));
    console.log("ℹ️  NOTE: This script ONLY INSERTS new data");
    console.log("ℹ️  It does NOT delete any existing data");
    console.log("ℹ️  Make sure to manually delete problematic entries first");
    console.log("=".repeat(60));
    
    // Insert photos first, then property photos (due to foreign key dependency)
    console.log("📊 Inserting photo data...");
    insertResults.push(await insertPhotos());
    
    console.log("🔗 Inserting property photo relationships...");
    insertResults.push(await insertPropertyPhotos());
    
    const endTime: number = Date.now();
    const duration: string = ((endTime - startTime) / 1000).toFixed(2);
    
    // Print summary
    printInsertSummary(insertResults);
    
    console.log(`✅ Photo data insertion completed in ${duration}s!`);
    console.log("=".repeat(60));
    console.log("=".repeat(60));
    
  } catch (error) {
    console.error("❌ Error inserting photo data:", error);
    
    // Print partial summary if we have any results
    if (insertResults.length > 0) {
      printInsertSummary(insertResults);
    }
    
    throw error;
  } finally {
    await pool.end();
    console.log("🔌 Database connection closed");
  }
};

// ===============================
// EXPORTS
// ===============================

export { main as insertPhotoData };
export type { PhotoData, PropertyPhotoData, InsertResult, FailedItem };

// ===============================
// CLI EXECUTION
// ===============================

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: Error) => {
    console.error("💥 Fatal error during photo insertion:", error);
    process.exit(1);
  });
}
