import "dotenv/config";
import { sql } from "@repo/db/drizzle-orm";
import { db } from "@repo/db/db";

export async function resetDatabase(): Promise<void> {
  try {
    // console.log("🧹 Resetting database for tests...");
    await db.execute(sql`
      DO $$
        BEGIN
          EXECUTE (
            SELECT 'TRUNCATE TABLE ' || string_agg(quote_ident(tablename), ', ') || ' CASCADE'
            FROM pg_tables
            WHERE schemaname = 'public'
              AND tablename NOT LIKE 'drizzle_%'
              AND tablename != '__drizzle_migrations'
              AND tablename NOT LIKE 'pg_%'
              AND tablename NOT LIKE 'information_%'
          );
        EXCEPTION
          WHEN others THEN
            RAISE NOTICE 'No tables to truncate or error occurred: %', SQLERRM;
        END
      $$;
    `);
  } catch (error) {
    console.error("❌ Error resetting database:", error);
    throw error;
  }
}

export async function closeConnection(): Promise<void> {}

export async function teardown(): Promise<void> {
  console.log("🔄 Closing database connections...");
  await closeConnection();
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
}
