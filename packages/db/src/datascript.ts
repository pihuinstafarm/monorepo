import { main } from "./data.ts";

main()
  .then(() => {
    console.log("🌱 Database Adding completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error during database seeding:", error);
    process.exit(1);
  });
