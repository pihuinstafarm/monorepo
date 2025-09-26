import "dotenv/config";
import { sql, eq, SQL, getTableName } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import {
  adminOnlyTables,
  admins,
  allTables,
  tableHistory,
  tableHistoryOperationEnum,
  tableHistoryRoleEnum,
  userAccessibleTables,
  users,
} from "./schema.ts";// BUILD ERROR
import * as s from "./schema.ts";
import type {
  PgInsertValue,
  PgSelectBuilder,
  PgTable,
  PgUpdateSetSource,
  SelectedFields,
} from "drizzle-orm/pg-core";

const _db = drizzle(process.env.DATABASE_URL!, { schema: s });

type AllTables = keyof typeof allTables;
type AdminTables = keyof typeof adminOnlyTables;
type UserTables = keyof typeof userAccessibleTables;
type TableRowWithId = { id: string; [key: string]: any | undefined };

export class DatabaseWrapper {
  private isDev: boolean;
  constructor(isDev: boolean = false) {
    this.isDev = isDev;
  }

  public isDevMode() {
    return this.isDev;
  }

  private async saveHistory(
    data: TableRowWithId[],
    tableName: AllTables,
    operation: (typeof tableHistoryOperationEnum.enumValues)[number],
    role: (typeof tableHistoryRoleEnum.enumValues)[number],
    actionPerformedById: string
  ) {
    if (data.length === 0) {
      console.warn(`No data to save for ${tableName} table history.`);
      return;
    }
    await _db
      .insert(tableHistory)
      .values(
        data.map((d) => ({
          affectedId: d.id,
          tableName: tableName,
          data: d,
          operation: operation,
          operationPerformedByAdminId:
            role === "Admin" ? actionPerformedById : null,
          operationPerformedByUserId:
            role === "User" ? actionPerformedById : null,
        }))
      )
      .catch((err) => {
        console.log(`Failed to save ${tableName} table history:`, err);
      });
  }

  private async checkAdminExists(adminId: string): Promise<boolean> {
    const res = await _db.select().from(admins).where(eq(admins.id, adminId));
    if (res.length > 0) return true;
    return false;
  }

  private async checkUserExists(userId: string): Promise<boolean> {
    const res = await _db.select().from(users).where(eq(users.id, userId));
    if (res.length > 0) return true;
    return false;
  }

  async insertAsAdmin<TTable extends PgTable>(
    adminId: string,
    table: TTable,
    data:
      | Omit<PgInsertValue<TTable>, "adminCreatedBy" | "adminUpdatedBy">
      | Omit<PgInsertValue<TTable>, "adminCreatedBy" | "adminCreatedBy">[]
  ) {
    // Check Admin Id
    const adminExists = await this.checkAdminExists(adminId);
    if (!adminExists) throw new Error("Invalid Admin Id.");

    // Find table name
    const tableName = Object.keys(allTables).find(
      (name) => name === getTableName(table)
    ) as AllTables | undefined;
    if (!tableName) {
      throw new Error(
        "Insert operations are not allowed as admin on this table."
      );
    }

    // Perform Operation
    // Save History
    if (!Array.isArray(data)) {
      const res = (await _db
        .insert(allTables[tableName])
        .values({ ...data, adminCreatedBy: adminId, adminUpdatedBy: adminId })
        .returning()) as TTable["$inferSelect"][];

      if (res.length === 0) {
        console.error("Insert operation returned no rows.");
        throw new Error("Insert operation failed, no rows returned.");
      }
      await this.saveHistory(
        res as any[],
        tableName,
        "INSERT",
        "Admin",
        adminId
      );
      return res;
    } else {
      const res = (await _db
        .insert(allTables[tableName])
        .values(
          data.map((d) => ({
            ...d,
            adminCreatedBy: adminId,
            adminUpdatedBy: adminId,
          }))
        )
        .returning()) as TTable["$inferSelect"][];

      await this.saveHistory(
        res as any[],
        tableName,
        "INSERT",
        "Admin",
        adminId
      );
      return res;
    }
  }

  async insertAsUser<TTable extends PgTable>(
    userId: string,
    table: TTable,
    data:
      | Omit<PgInsertValue<TTable>, "createdBy" | "updatedBy">
      | Omit<PgInsertValue<TTable>, "createdBy" | "updatedBy">[]
  ): Promise<TTable["$inferSelect"][]> {
    // Check Admin Id
    const userExists = await this.checkUserExists(userId);
    if (!userExists) throw new Error("Invalid User Id.");

    // Find table name
    const tableName = Object.keys(userAccessibleTables).find(
      (name) => name === getTableName(table)
    ) as UserTables | undefined;
    if (!tableName) {
      throw new Error(
        "Insert operations are not allowed as user on this table."
      );
    }

    // Perform Operation
    // Save History
    if (!Array.isArray(data)) {
      const res = (await _db
        .insert(userAccessibleTables[tableName])
        .values({ ...data, createdBy: userId, updatedBy: userId })
        .returning()) as TTable["$inferSelect"][];

      await this.saveHistory(res as any[], tableName, "INSERT", "User", userId);
      return res;
    } else {
      const res = (await _db
        .insert(userAccessibleTables[tableName])
        .values(
          data.map((d) => ({ ...d, createdBy: userId, updatedBy: userId }))
        )
        .returning()) as TTable["$inferSelect"][];

      await this.saveHistory(res as any[], tableName, "INSERT", "User", userId);
      return res;
    }
  }

  async updateAsAdmin<TTable extends PgTable>(
    adminId: string,
    table: TTable,
    data:
      | Omit<PgUpdateSetSource<TTable>, "adminUpdatedBy">
      | Omit<PgUpdateSetSource<TTable>, "updatedBy">[],
    filter: SQL | undefined
  ): Promise<TTable["$inferSelect"][]> {
    // Check Admin Id
    const adminExists = await this.checkAdminExists(adminId);
    if (!adminExists) throw new Error("Invalid Admin Id.");

    // Find table name
    const tableName = Object.keys(allTables).find(
      (name) => getTableName(table) === name
    ) as AllTables | undefined;
    if (!tableName) {
      throw new Error(
        "Update operations are not allowed as admin on this table."
      );
    }

    // Perform Operation
    // Save History
    const prevData = (await _db
      .select()
      .from(allTables[tableName])
      .where(filter)) as TableRowWithId[];

    const res = (await _db
      .update(allTables[tableName])
      .set({ ...data, adminUpdatedBy: adminId })
      .where(filter)
      .returning()) as TTable["$inferSelect"][];

    await this.saveHistory(prevData, tableName, "UPDATE", "Admin", adminId);
    return res;
  }

  async updateAsUser<TTable extends PgTable>(
    userId: string,
    table: TTable,
    data:
      | Omit<PgUpdateSetSource<TTable>, "updatedBy">
      | Omit<PgUpdateSetSource<TTable>, "updatedBy">[],
    filter: SQL
  ) {
    // Check User Id
    const userExists = await this.checkUserExists(userId);
    if (!userExists) throw new Error("Invalid User Id.");

    // Find table name
    const tableName = Object.keys(userAccessibleTables).find(
      (name) => name === getTableName(table)
    ) as UserTables | undefined;
    if (!tableName) {
      throw new Error(
        "Update operations are not allowed as user on this table."
      );
    }

    // Perform Operation
    // Save History
    const prevData = (await _db
      .select()
      .from(userAccessibleTables[tableName])
      .where(filter)) as TableRowWithId[];

    const res = (await _db
      .update(userAccessibleTables[tableName])
      .set({ ...data, updatedBy: userId })
      .where(filter)
      .returning()) as TTable["$inferSelect"][];

    await this.saveHistory(prevData, tableName, "UPDATE", "User", userId);
    return res;
  }

  async deleteAsAdmin<TTable extends PgTable>(
    adminId: string,
    table: TTable,
    filter: SQL | undefined
  ) {
    // Check Admin Id
    if (!filter) throw new Error("Filter is required for delete operation.");
    const adminExists = await this.checkAdminExists(adminId);
    if (!adminExists) throw new Error("Invalid Admin Id.");

    // Find table name
    const tableName = Object.keys(allTables).find(
      (name) => name === getTableName(table)
    ) as AllTables | undefined;
    if (!tableName) {
      throw new Error(
        "Update operations are not allowed as admin on this table."
      );
    }

    const res = (await _db
      .delete(allTables[tableName])
      .where(filter)
      .returning()) as TTable["$inferSelect"][];
    await this.saveHistory(
      res as TableRowWithId[],
      tableName,
      "DELETE",
      "Admin",
      adminId
    );
    return res;
  }

  async deleteAsUser<TTable extends PgTable>(
    userId: string,
    table: TTable,
    filter: SQL | undefined
  ) {
    if (!filter) throw new Error("Filter is required for delete operation.");
    // Check user id
    const userExists = await this.checkUserExists(userId);
    if (!userExists) throw new Error("Invalid User Id.");

    // Find table name
    const tableName = Object.keys(userAccessibleTables).find(
      (name) => name === getTableName(table)
    ) as UserTables | undefined;
    if (!tableName) {
      throw new Error(
        "Update operations are not allowed as user on this table."
      );
    }

    const res = (await _db
      .delete(userAccessibleTables[tableName])
      .where(filter)
      .returning()) as TTable["$inferSelect"][];

    await this.saveHistory(
      res as TableRowWithId[],
      tableName,
      "DELETE",
      "User",
      userId
    );
    return res;
  }
}

const dbWrapper = new DatabaseWrapper();

export const getDB = (dbWrapper: DatabaseWrapper) => {
  const db = new Proxy(dbWrapper, {
    get(target, prop, receiver) {
      // if (
      //   !target.isDevMode() &&
      //   (prop === "insert" || prop === "update" || prop === "delete")
      // ) {
      //   throw new Error(
      //     `Direct ${String(prop)} operations are not allowed. Use ${String(prop)}AsAdmin or ${String(prop)}AsUser methods instead.`
      //   );
      // }

      if (prop in target) {
        return Reflect.get(target, prop, receiver);
      }

      const value = Reflect.get(_db, prop);

      if (typeof value === "function") {
        return value.bind(_db);
      }

      return value;
    },
  }) as DatabaseWrapper & typeof _db;
  return db;
};

export const db = getDB(dbWrapper);

async function main() {
  await _db.execute(sql`select 1+1`);
}

main().then(() => {
  console.log("Database Connected...");
});