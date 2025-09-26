import fs from "fs";
import path from "path";

// ===============================
// ERROR LOGGER CLASS
// ===============================

export class ErrorLogger {
  private errorFile: string;
  private errors: any[] = [];

  constructor(errorFilePath: string = "./seed-errors.json") {
    this.errorFile = errorFilePath;
  }

  /**
   * Clear the error file at the start of seeding
   */
  clearErrorFile(): void {
    try {
      // Create empty array in the file
      fs.writeFileSync(this.errorFile, JSON.stringify([], null, 2), 'utf-8');
      console.log(`🗑️  Cleared error file: ${this.errorFile}`);
    } catch (error) {
      console.error(`❌ Failed to clear error file: ${error}`);
    }
  }

  /**
   * Add an error to the collection and immediately write to file
   */
  logError(tableName: string, itemId: string | number, error: string, item: any): void {
    const errorEntry = {
      timestamp: new Date().toISOString(),
      tableName,
      itemId,
      error,
    };
    
    this.errors.push(errorEntry);
    
    // Immediately write to file
    this.writeErrorsToFile();
    
    // Also log to console
    console.log(`❌ [${tableName}] ID ${itemId}: ${error}`);
  }

  /**
   * Write all errors to file
   */
  private writeErrorsToFile(): void {
    try {
      fs.writeFileSync(this.errorFile, JSON.stringify(this.errors, null, 2), 'utf-8');
    } catch (error) {
      console.error(`❌ Failed to write to error file: ${error}`);
    }
  }

  /**
   * Get error count
   */
  getErrorCount(): number {
    return this.errors.length;
  }

  /**
   * Get all errors
   */
  getErrors(): any[] {
    return this.errors;
  }

  /**
   * Print summary of errors
   */
  printErrorSummary(): void {
    if (this.errors.length === 0) {
      console.log("✅ No errors logged during seeding!");
      return;
    }

    console.log(`\n📝 Total errors logged: ${this.errors.length}`);
    console.log(`📁 Error details saved to: ${this.errorFile}`);
    
    // Group errors by table
    const errorsByTable: Record<string, number> = {};
    this.errors.forEach(error => {
      errorsByTable[error.tableName] = (errorsByTable[error.tableName] || 0) + 1;
    });
    
    console.log("\n📊 Errors by table:");
    Object.entries(errorsByTable).forEach(([table, count]) => {
      console.log(`   • ${table}: ${count} errors`);
    });
  }
}

// Create a global instance
export const errorLogger = new ErrorLogger();