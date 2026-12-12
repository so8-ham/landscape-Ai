import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDB } from "../config/db.js";

/**
 * CLI script to create or promote an ADMIN / SUPER_ADMIN account safely.
 * Usage:
 *   node scripts/createAdmin.js <email> <password> [name] [ADMIN|SUPER_ADMIN]
 */
const run = async () => {
  const [, , emailArg, passwordArg, nameArg, roleArg] = process.argv;

  if (!emailArg || !passwordArg) {
    console.error(
      "Usage: node scripts/createAdmin.js <email> <password> [name] [ADMIN|SUPER_ADMIN]"
    );
    process.exit(1);
  }

  const role = roleArg === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";
  const name = nameArg || "Platform Administrator";
  const email = emailArg.trim().toLowerCase();

  await connectDB();

  let user = await User.findOne({ email }).select("+password");
  if (user) {
    user.role = role;
    user.isActive = true;
    user.isVerified = true;
    if (nameArg) user.name = nameArg;
    if (passwordArg) user.password = passwordArg;
    await user.save();
    console.log(`Updated existing user '${email}' to role '${role}'.`);
  } else {
    user = await User.create({
      name,
      email,
      password: passwordArg,
      accountType: "BUSINESS",
      businessName: "PropertyGuard Administration",
      role,
      isActive: true,
      isVerified: true,
    });
    console.log(`Created new ${role} account for '${email}'.`);
  }

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(async (err) => {
  console.error("Failed to create admin:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
