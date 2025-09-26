import "dotenv/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { db } from "@repo/db/db";

export default db;

// async function main() {
//   await db.execute(sql`select 1+1`);
// }

// main().then(() => {
//   console.log("Database Connected...");
// });
