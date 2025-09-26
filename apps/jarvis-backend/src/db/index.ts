// import "postgres";
// import { drizzle } from "drizzle-orm/postgres-js";
// import * as schema from "./schema";
// import dotenv from "dotenv";

// dotenv.config();
// export const db = drizzle(process.env.DATABASE_URL!, { schema });

// const testConnection = async () => {
  //   const res = await db.select().from(schema.properties).limit(1);
  //   console.log("Database connected.");
  // };
  
// testConnection().catch((err) => {
  //   throw new Error(err);
  // });


  
  // const { db } = require("@repo/db/db");

  // module.exports = { db };
  

  export { db } from "@repo/db/db";