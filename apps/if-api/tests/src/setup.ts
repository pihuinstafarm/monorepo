import { afterAll, beforeAll } from "vitest";
import { teardown, checkDatabaseConnection } from "../utils/db-utils.js";

// Global test setup
beforeAll(async () => {
  console.log("🚀 Setting up test environment...");

  // Check if database is accessible
  const isConnected = await checkDatabaseConnection();
  if (!isConnected) {
    throw new Error(
      "Database connection failed. Please check your TEST_DATABASE_URL environment variable."
    );
  }

  console.log("✅ Test environment ready");
});

// Global test teardown
afterAll(async () => {
  console.log("🧹 Cleaning up test environment...");
  await teardown();
});
