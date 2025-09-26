import { DatabaseWrapper, getDB } from "@repo/db/db";

const dbWrapper = new DatabaseWrapper(true);

export const db = getDB(dbWrapper);
