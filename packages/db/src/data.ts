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

interface DataFiles {
  // Independent tables (no foreign key dependencies)
  admins: string;
  activities: string;
  amenities: string;
  customers: string;
  states: string;
  tags: string;
  users: string;
  propertyTypes: string;
  cancellationPlans: string;
  
  // Dependent tables (have foreign key dependencies)
  cities: string;
  areas: string;
  photos: string;
  cms: string;
  cancellationPercentages: string;
  properties: string;
  managersOnProperties: string;
  caretakersOnProperties: string;
  ownersOnProperties: string;
  bookings: string;
  collections: string;
  propertyCancellationPlans: string;
  activitiesOnProperties: string;
  amenitiesOnProperties: string;
  collectionProperties: string;
  safetyHygiene: string;
  safetyHygienOnProperties: string;
  singlePages: string;
  carousel: string;
  enquiries: string;
  coupons: string;
  blockedDates: string,
  propertyPhotos: string,
}

interface FailedItem {
  id: string | number;
  error: string;
  item: any;
}

interface SeedResult {
  tableName: string;
  recordsSeeded: number;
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
  // Try common ID field names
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

const DATA_DIR: string = "./src/extracted";

const dataFiles: DataFiles = {
  // Independent tables (no foreign key dependencies)
  admins: path.join(DATA_DIR, "admins.json"),
  activities: path.join(DATA_DIR, "activities.json"),
  amenities: path.join(DATA_DIR, "amenities.json"),
  customers: path.join(DATA_DIR, "customers.json"),
  states: path.join(DATA_DIR, "states.json"),
  tags: path.join(DATA_DIR, "tags.json"),
  users: path.join(DATA_DIR, "users.json"),
  propertyTypes: path.join(DATA_DIR, "propertyTypes.json"),
  cancellationPlans: path.join(DATA_DIR, "cancellationPlans.json"),
  
  // Dependent tables (have foreign key dependencies)
  cities: path.join(DATA_DIR, "cities.json"),
  areas: path.join(DATA_DIR, "areas.json"),
  photos: path.join(DATA_DIR, "photos.json"),
  cms: path.join(DATA_DIR, "cms.json"),
  cancellationPercentages: path.join(DATA_DIR, "cancellationPercentages.json"),
  properties: path.join(DATA_DIR, "properties.json"),
  managersOnProperties: path.join(DATA_DIR, "managersOnProperties.json"),
  caretakersOnProperties: path.join(DATA_DIR, "caretakersOnProperties.json"),
  ownersOnProperties: path.join(DATA_DIR, "ownersOnProperties.json"),
  bookings: path.join(DATA_DIR, "bookings.json"),
  collections: path.join(DATA_DIR, "collections.json"),
  propertyCancellationPlans: path.join(DATA_DIR, "propertyCancellationPlans.json"),
  activitiesOnProperties: path.join(DATA_DIR, "activitiesOnProperties.json"),
  amenitiesOnProperties: path.join(DATA_DIR, "amenitiesOnProperties.json"),
  collectionProperties: path.join(DATA_DIR, "collectionProperties.json"),
  safetyHygiene: path.join(DATA_DIR, "safetyHygiene.json"),
  safetyHygienOnProperties: path.join(DATA_DIR, "safetyHygieneOnProperties.json"),
  singlePages: path.join(DATA_DIR, "singlePages.json"),
  carousel: path.join(DATA_DIR, "carousel.json"),
  enquiries: path.join(DATA_DIR, "enquiries.json"),
  coupons: path.join(DATA_DIR, "coupons.json"),
  blockedDates: path.join(DATA_DIR, "blockedDates.json"),
  propertyPhotos: path.join(DATA_DIR, "propertyPhotos.json"),
  // Currently commented out tables
};

// ===============================
// SEEDER FUNCTIONS
// ===============================

/**
 * Generic seeder function with individual item error handling
 * @param tableName - Name of the table being seeded
 * @param emoji - Emoji for console output
 * @param dataFilePath - Path to the JSON data file
 * @param schemaTable - Drizzle schema table object
 * @param batchSize - Number of items to process in each batch (default: 100)
 * @returns Promise<SeedResult>
 */
async function seedTable<T = any>(
  tableName: string, 
  emoji: string, 
  dataFilePath: string, 
  schemaTable: any,
  batchSize: number = 100
): Promise<SeedResult> {
  console.log(`${emoji} Seeding ${tableName}...`);
  
  try {
    const data: T[] = await readData<T[]>(dataFilePath);
    
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.log(`⚠️  No ${tableName} data found or file is empty`);
      console.log(`..........................................`);
      
      return {
        tableName,
        recordsSeeded: 0,
        recordsFailed: 0,
        success: true
      };
    }

    let recordsSeeded = 0;
    let recordsFailed = 0;
    const failedItems: FailedItem[] = [];

    // Process data in batches
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      
      // Try to insert the entire batch first
      try {
        await db.insert(schemaTable).values(batch);
        recordsSeeded += batch.length;
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}: Seeded ${batch.length} ${tableName}`);
      } catch (batchError) {
        console.log(`⚠️  Batch ${Math.floor(i / batchSize) + 1} failed, trying individual items...`);
        
        // If batch fails, try inserting items individually
        for (const item of batch) {
          try {
            await db.insert(schemaTable).values([item]);
            recordsSeeded++;
          } catch (itemError) {
            recordsFailed++;
            const itemId = getItemId(item);
            const errorMessage = itemError instanceof Error ? itemError.message : String(itemError);
            
            // Log error to both in-memory collection and file
            errorLogger.logError(tableName, itemId, errorMessage, item);
            
            failedItems.push({
              id: itemId,
              error: errorMessage,
              item: item
            });
          }
        }
      }
    }
    
    // Log summary for this table
    if (recordsFailed > 0) {
      console.log(`⚠️  ${tableName}: ${recordsSeeded} seeded, ${recordsFailed} failed`);
      console.log(`❌ Failed IDs: ${failedItems.map(f => f.id).join(', ')}`);
    } else {
      console.log(`✅ Seeded all ${recordsSeeded} ${tableName}`);
    }
    
    console.log(`..........................................`);
    
    return {
      tableName,
      recordsSeeded,
      recordsFailed,
      success: recordsFailed === 0, // Consider success only if no failures
      failedItems: failedItems.length > 0 ? failedItems : undefined
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Error seeding ${tableName}: ${errorMessage}`);
    
    // Log table-level error
    errorLogger.logError(tableName, 'TABLE_ERROR', errorMessage, { tableName, filePath: dataFilePath });
    
    console.log(`..........................................`);
    
    return {
      tableName,
      recordsSeeded: 0,
      recordsFailed: 0,
      success: false,
      error: errorMessage
    };
  }
}

// ===============================
// INDIVIDUAL SEED FUNCTIONS
// ===============================

export const seedAdmins = (): Promise<SeedResult> => 
  seedTable("admins", "👨‍💼", dataFiles.admins, schema.admins);

export const seedActivities = (): Promise<SeedResult> => 
  seedTable("activities", "🎯", dataFiles.activities, schema.activities);

export const seedAmenities = (): Promise<SeedResult> => 
  seedTable("amenities", "🛏️", dataFiles.amenities, schema.amenities);

export const seedCustomers = (): Promise<SeedResult> => 
  seedTable("customers", "👤", dataFiles.customers, schema.customers);

export const seedStates = (): Promise<SeedResult> => 
  seedTable("states", "🗺️", dataFiles.states, schema.states);

export const seedTags = (): Promise<SeedResult> => 
  seedTable("tags", "🏷️", dataFiles.tags, schema.tags);

export const seedUsers = (): Promise<SeedResult> => 
  seedTable("users", "👔", dataFiles.users, schema.users);

export const seedCities = (): Promise<SeedResult> => 
  seedTable("cities", "🏙️", dataFiles.cities, schema.cities);

export const seedAreas = (): Promise<SeedResult> => 
  seedTable("areas", "📍", dataFiles.areas, schema.areas);

export const seedPropertyTypes = (): Promise<SeedResult> => 
  seedTable("property types", "🏠", dataFiles.propertyTypes, schema.propertyTypes);

export const seedCancellationPlans = (): Promise<SeedResult> => 
  seedTable("cancellation plans", "❌", dataFiles.cancellationPlans, schema.cancellationPlans);

export const seedPhotos = (): Promise<SeedResult> => 
  seedTable("photos", "📷", dataFiles.photos, schema.photos);

export const seedCms = (): Promise<SeedResult> => 
  seedTable("CMS", "📝", dataFiles.cms, schema.cms);

export const seedCancellationPercentages = (): Promise<SeedResult> => 
  seedTable("cancellationPercentages", "❌", dataFiles.cancellationPercentages, schema.cancellationPercentages);

export const seedProperties = (): Promise<SeedResult> => 
  seedTable("properties", "🏠", dataFiles.properties, schema.properties);

export const seedManagersOnProperties = (): Promise<SeedResult> => 
  seedTable("managers on properties", "👔", dataFiles.managersOnProperties, schema.managersOnProperties);

export const seedCaretakersOnProperties = (): Promise<SeedResult> => 
  seedTable("caretakers on properties", "👨‍🔧", dataFiles.caretakersOnProperties, schema.caretakersOnProperties);

export const seedOwnersOnProperties = (): Promise<SeedResult> =>
  seedTable("owners on properties", "👑", dataFiles.ownersOnProperties, schema.ownersOnProperties);

export const seedBookings = (): Promise<SeedResult> => 
  seedTable("bookings", "📅", dataFiles.bookings, schema.bookings);

export const seedCollections = (): Promise<SeedResult> => 
  seedTable("collections", "📚", dataFiles.collections, schema.collections);

export const seedPropertyCancellationPlans = (): Promise<SeedResult> =>
  seedTable("property on cancellation plans", "🏠❌", dataFiles.propertyCancellationPlans, schema.propertyCancellationPlans);

export const seedActivitiesOnProperties = (): Promise<SeedResult> =>
  seedTable("activities on properties", "🎯🏠", dataFiles.activitiesOnProperties, schema.activitiesOnProperties);

export const seedAmenitiesOnProperties = (): Promise<SeedResult> =>
  seedTable("amenities on properties", "🛏️🏠", dataFiles.amenitiesOnProperties, schema.amenitiesOnProperties);

export const seedCollectionProperties = (): Promise<SeedResult> =>
  seedTable("collection properties", "🏘️", dataFiles.collectionProperties, schema.collectionProperties);

export const seedSafetyHygiene = (): Promise<SeedResult> =>
  seedTable("safety hygiene", "🧼", dataFiles.safetyHygiene, schema.safetyHygiene);

export const seedSafetyHygienOnProperties = (): Promise<SeedResult> =>
  seedTable("safety hygiene on properties", "🧼🏠", dataFiles.safetyHygienOnProperties, schema.safetyHygieneOnProperties);

export const seedSinglePages = (): Promise<SeedResult> =>
  seedTable("single pages", "📄", dataFiles.singlePages, schema.singlePages);

export const seedCarousel = (): Promise<SeedResult> => 
  seedTable("carousel", "🎠", dataFiles.carousel, schema.carousel);

export const seedEnquiries = (): Promise<SeedResult> => 
  seedTable("enquiries", "💬", dataFiles.enquiries, schema.enquiries);

export const seedCoupons = (): Promise<SeedResult> => 
  seedTable("coupons", "🎟️", dataFiles.coupons, schema.coupons);

export const blockedDates = (): Promise<SeedResult> =>
  seedTable("blockedDates", "📅", dataFiles.blockedDates, schema.blockedDates);

export const propertyPhotos = (): Promise<SeedResult> =>
  seedTable("propertyPhotos", "📸", dataFiles.propertyPhotos, schema.propertyPhotos);
// ===============================
// COMMENTED OUT SEED FUNCTIONS
// (Uncomment when ready to use)
// ===============================



// ===============================
// DATABASE RESET FUNCTION
// ===============================

async function resetDatabase(): Promise<void> {
  console.log("🔄 Resetting database...");
  
  try {
    await db.execute(sql`
      DO $$
        BEGIN
          EXECUTE (
            SELECT 'TRUNCATE TABLE ' || string_agg(quote_ident(tablename), ', ') || ' CASCADE'
            FROM pg_tables
            WHERE schemaname = 'public'
          );
        END
      $$;
    `);
    console.log("✅ Database reset successfully");
  } catch (error) {
    console.error("❌ Error resetting database:", error);
    throw error;
  }
}

// ===============================
// SEEDING SUMMARY FUNCTION
// ===============================

function printSeedingSummary(results: SeedResult[]): void {
  console.log("\n" + "=".repeat(60));
  console.log("📊 SEEDING SUMMARY");
  console.log("=".repeat(60));
  
  const successful = results.filter(r => r.success && r.recordsFailed === 0);
  const partialSuccess = results.filter(r => r.success && r.recordsSeeded > 0 && r.recordsFailed > 0);
  const failed = results.filter(r => !r.success);
  const totalRecordsSeeded = results.reduce((sum, r) => sum + r.recordsSeeded, 0);
  const totalRecordsFailed = results.reduce((sum, r) => sum + r.recordsFailed, 0);
  
  console.log(`✅ Fully successful: ${successful.length}/${results.length} tables`);
  console.log(`⚠️  Partially successful: ${partialSuccess.length}/${results.length} tables`);
  console.log(`❌ Failed: ${failed.length}/${results.length} tables`);
  console.log(`📝 Total records seeded: ${totalRecordsSeeded}`);
  console.log(`💥 Total records failed: ${totalRecordsFailed}`);
  
  if (partialSuccess.length > 0) {
    console.log("\n⚠️  PARTIAL FAILURES:");
    partialSuccess.forEach(r => {
      console.log(`• ${r.tableName}: ${r.recordsSeeded} seeded, ${r.recordsFailed} failed`);
      if (r.failedItems && r.failedItems.length > 0) {
        const failedIds = r.failedItems.slice(0, 10).map(f => f.id); // Show first 10 IDs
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
// MAIN SEEDING FUNCTION
// ===============================

export const main = async (): Promise<void> => {
  const startTime: number = Date.now();
  const seedResults: SeedResult[] = [];
  
  try {
    // Clear error file at the start
    console.log("🧹 Initializing error logging...");
    errorLogger.clearErrorFile();
    
    // Reset database
    await resetDatabase();

    console.log("🌱 Starting database seeding...");
    console.log("=".repeat(60));
    console.log("=".repeat(60));
    
    // Seed independent tables first (no foreign key dependencies)
    console.log("📊 Seeding independent tables...");
    seedResults.push(await seedAdmins());
    seedResults.push(await seedActivities());
    seedResults.push(await seedAmenities());
    seedResults.push(await seedCustomers());
    seedResults.push(await seedStates());
    seedResults.push(await seedTags());
    seedResults.push(await seedUsers());
    seedResults.push(await seedPropertyTypes());
    seedResults.push(await seedCancellationPlans());
    
    console.log("🔗 Seeding dependent tables...");
    // Seed dependent tables (with foreign key dependencies)
    seedResults.push(await seedCities()); // depends on states
    seedResults.push(await seedAreas()); // depends on cities

    // Uncomment these as needed:
    seedResults.push(await seedPhotos());
    seedResults.push(await seedCms());
    seedResults.push(await seedCancellationPercentages());
    seedResults.push(await seedProperties());
    seedResults.push(await seedManagersOnProperties());
    seedResults.push(await seedCaretakersOnProperties());
    seedResults.push(await seedOwnersOnProperties());
    seedResults.push(await seedBookings());
    seedResults.push(await seedCollections());
    seedResults.push(await seedPropertyCancellationPlans());
    seedResults.push(await seedActivitiesOnProperties());
    seedResults.push(await seedAmenitiesOnProperties());
    seedResults.push(await seedCollectionProperties());
    seedResults.push(await seedSafetyHygiene());
    seedResults.push(await seedSafetyHygienOnProperties());
    seedResults.push(await seedSinglePages());
    seedResults.push(await seedCarousel());
    seedResults.push(await seedEnquiries());
    seedResults.push(await seedCoupons());  // Not Finished
    seedResults.push(await blockedDates());
    seedResults.push(await propertyPhotos());

    
    const endTime: number = Date.now();
    const duration: string = ((endTime - startTime) / 1000).toFixed(2);
    
    // Print summary
    printSeedingSummary(seedResults);
    
    console.log(`✅ Database seeding completed in ${duration}s!`);
    console.log("=".repeat(60));
    console.log("=".repeat(60));
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    
    // Print partial summary if we have any results
    if (seedResults.length > 0) {
      printSeedingSummary(seedResults);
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

export { main as seedDatabase };
export type { DataFiles, SeedResult, FailedItem };

// ===============================
// CLI EXECUTION
// ===============================

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error: Error) => {
    console.error("💥 Fatal error during seeding:", error);
    process.exit(1);
  });
}