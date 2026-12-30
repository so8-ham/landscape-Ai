import mongoose from "mongoose";

const databaseBackupSchema = new mongoose.Schema(
  {
    backupName: {
      type: String,
      required: true,
      trim: true,
    },
    triggeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    source: {
      type: String,
      enum: ["ADMIN_UI", "CLI_SCRIPT", "SCHEDULED"],
      default: "ADMIN_UI",
    },
    checksumSha256: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 0,
    },
    collectionCounts: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    totalDocuments: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["COMPLETED", "RESTORED", "FAILED"],
      default: "COMPLETED",
    },
    notes: {
      type: String,
      default: null,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

databaseBackupSchema.index({ createdAt: -1 });

const DatabaseBackup = mongoose.model("DatabaseBackup", databaseBackupSchema);

export default DatabaseBackup;
