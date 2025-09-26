import { reset_db } from "@/api/queries";
import { migrateDbIfNeeded } from "@/api/sqlite";
import { usePopup } from "@/store/loadingPopupStore";
import { useProperties } from "@/store/propertyStore";
import { useSQLiteContext } from "expo-sqlite";

export const useDbOptions = () => {
  const db = useSQLiteContext();
  const { reset: resetPropertyStore } = useProperties();
  const popup = usePopup();

  const resetDb = async () => {
    await db.execAsync(reset_db);
    await migrateDbIfNeeded(db);
    await resetPropertyStore();
    popup.setSuccess("Database reset Successful.");
  };
  return {
    resetDb,
  };
};
