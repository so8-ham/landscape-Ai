import crypto from "crypto";
import User from "../models/User.js";
import Property from "../models/Property.js";
import Document from "../models/Document.js";
import Extraction from "../models/Extraction.js";
import Analysis from "../models/Analysis.js";
import Finding from "../models/Finding.js";
import AdminActivityLog from "../models/AdminActivityLog.js";
import AdminSetting from "../models/AdminSetting.js";
import Payment from "../models/Payment.js";
import DatabaseBackup from "../models/DatabaseBackup.js";

const COLLECTION_MAP = {
  users: User,
  properties: Property,
  documents: Document,
  extractions: Extraction,
  analyses: Analysis,
  findings: Finding,
  adminActivityLogs: AdminActivityLog,
  adminSettings: AdminSetting,
  payments: Payment,
};

export const computeBackupChecksum = (collections) => {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(collections))
    .digest("hex");
};

/**
 * Exports all platform collections into a checksummed JSON snapshot.
 * Strips sensitive authentication hashes (password, OTP hashes, signatures).
 */
export const createDatabaseBackup = async ({
  triggeredBy = null,
  source = "ADMIN_UI",
  notes = null,
} = {}) => {
  const collections = {};
  const collectionCounts = {};
  let totalDocuments = 0;

  for (const [name, Model] of Object.entries(COLLECTION_MAP)) {
    let query = Model.find({});
    if (name === "users") {
      query = query.select(
        "-password -emailOtpHash -resetPasswordOtpHash -resetPasswordAttempts"
      );
    }
    if (name === "payments") {
      query = query.select("-razorpaySignature");
    }

    const docs = await query.lean();
    collections[name] = docs;
    collectionCounts[name] = docs.length;
    totalDocuments += docs.length;
  }

  const checksumSha256 = computeBackupChecksum(collections);
  const createdAt = new Date().toISOString();
  const backupName = `propertyguard-backup-${createdAt.replace(/[:.]/g, "-")}.json`;

  const snapshot = {
    meta: {
      app: "PropertyGuard AI",
      schemaVersion: "1.0",
      backupName,
      createdAt,
      source,
      checksumSha256,
      collectionCounts,
      totalDocuments,
    },
    collections,
  };

  const payloadString = JSON.stringify(snapshot, null, 2);
  const sizeBytes = Buffer.byteLength(payloadString, "utf8");

  const record = await DatabaseBackup.create({
    backupName,
    triggeredBy,
    source,
    checksumSha256,
    sizeBytes,
    collectionCounts,
    totalDocuments,
    status: "COMPLETED",
    notes,
  });

  return {
    record,
    snapshot,
    payloadString,
  };
};

/**
 * Verifies checksum and optionally restores non-user-credential collections from a snapshot.
 * For safety, users are never overwritten with empty passwords; dryRun=true previews counts.
 */
export const restoreDatabaseBackup = async ({
  snapshot,
  dryRun = true,
  triggeredBy = null,
  notes = null,
}) => {
  if (!snapshot || typeof snapshot !== "object" || !snapshot.collections) {
    const err = new Error("Invalid backup file format. Missing 'collections' object.");
    err.statusCode = 400;
    throw err;
  }

  const expectedChecksum = snapshot.meta?.checksumSha256;
  const actualChecksum = computeBackupChecksum(snapshot.collections);

  if (expectedChecksum && expectedChecksum !== actualChecksum) {
    const err = new Error(
      "Backup integrity check failed: SHA-256 checksum mismatch. File may be corrupted or modified."
    );
    err.statusCode = 400;
    throw err;
  }

  const summary = {};
  for (const [name, Model] of Object.entries(COLLECTION_MAP)) {
    const docs = snapshot.collections[name];
    if (!Array.isArray(docs)) {
      summary[name] = { incoming: 0, skipped: true };
      continue;
    }

    if (dryRun) {
      summary[name] = { incoming: docs.length, mode: "DRY_RUN" };
      continue;
    }

    if (name === "users") {
      // Never wipe existing users or overwrite passwords on JSON restore.
      let upserted = 0;
      for (const doc of docs) {
        if (!doc?._id) continue;
        const { password, emailOtpHash, resetPasswordOtpHash, ...safeFields } = doc;
        const exists = await Model.exists({ _id: doc._id });
        if (exists) {
          await Model.updateOne({ _id: doc._id }, { $set: safeFields });
          upserted += 1;
        }
      }
      summary[name] = { incoming: docs.length, updatedExisting: upserted };
      continue;
    }

    let restored = 0;
    for (const doc of docs) {
      if (!doc?._id) continue;
      await Model.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
      restored += 1;
    }
    summary[name] = { incoming: docs.length, upserted: restored };
  }

  if (!dryRun) {
    await DatabaseBackup.create({
      backupName: snapshot.meta?.backupName || `restore-${Date.now()}.json`,
      triggeredBy,
      source: "ADMIN_UI",
      checksumSha256: actualChecksum,
      sizeBytes: Buffer.byteLength(JSON.stringify(snapshot), "utf8"),
      collectionCounts: snapshot.meta?.collectionCounts || {},
      totalDocuments: snapshot.meta?.totalDocuments || 0,
      status: "RESTORED",
      notes: notes || "Verified & restored via Admin Console",
    });
  }

  return {
    verified: true,
    checksumSha256: actualChecksum,
    dryRun,
    summary,
  };
};
