import { main } from "./photo-new.ts";
// import main from "./photo-new.ts";


main()
  .then(() => {
    console.log("📸 Photo data replacement completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error during photo data replacement:", error);
    process.exit(1);
  }); 