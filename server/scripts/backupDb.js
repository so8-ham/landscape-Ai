import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { createDatabaseBackup } from "../services/backupService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backupsDir = path.resolve(__dirname, "..", "backups");

const run = async () => {
  await connectDB();

  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }

  const { record, payloadString } = await createDatabaseBackup({
    source: "CLI_SCRIPT",
    notes: "Manual CLI database backup",
  });

  const outputPath = path.join(backupsDir, record.backupName);
  fs.writeFileSync(outputPath, payloadString, "utf8");

  console.log("Database backup completed successfully:");
  console.log(`  File: ${outputPath}`);
  console.log(`  Documents: ${record.totalDocuments}`);
  console.log(`  Size: ${(record.sizeBytes / 1024).toFixed(2)} KB`);
  console.log(`  SHA-256: ${record.checksumSha256}`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(async (err) => {
  console.error("Backup failed:", err.message);
  await mongoose.connection.close();
  process.exit(1);
});
