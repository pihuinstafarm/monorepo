import { SQLiteDatabase } from "expo-sqlite";
import * as queries from "./queries";

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const DATABASE_VERSION = 2;
  let res = await db.getFirstAsync<{
    user_version: number;
  }>("PRAGMA user_version");

  let currentDbVersion = 0;
  if (res?.user_version) {
    currentDbVersion = res.user_version;
    console.log("Database version: ", currentDbVersion);
  }

  if (currentDbVersion >= DATABASE_VERSION) {
    console.log("Database Up to date");
    return;
  }
  if (currentDbVersion === 0) {
    await db.execAsync(queries.db_v1);
    currentDbVersion = 1;
    console.log("Database upgraded to v1");
  }
  // if (currentDbVersion === 1) {
  //   Add more migrations
  // }
  await db.execAsync(`PRAGMA user_version = ${currentDbVersion}`);
}
