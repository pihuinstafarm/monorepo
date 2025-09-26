import { main } from "./seed.ts";

main()
  .then(() => {
    console.log("🌱 Database seeding completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error during database seeding:", error);
    process.exit(1);
  });
