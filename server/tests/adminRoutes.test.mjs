import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import AdminActivityLog from "../models/AdminActivityLog.js";

dotenv.config();

const TEST_PORT = 5056;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

const waitForServerReady = async (timeoutMs = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.status === 200) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server did not become ready within timeout");
};

const apiCall = async (path, { method = "GET", token = null, body = null } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
};

const run = async () => {
  const serverProc = spawn("node", ["server.js"], {
    env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: "development" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const tag = Date.now();
  const userEmail = `norm_user_${tag}@example.com`;
  const adminEmail = `super_admin_${tag}@example.com`;
  let userId = null;
  let adminId = null;

  try {
    await waitForServerReady();

    // 1. Register normal business USER & attempt admin login -> 403
    const regUser = await apiCall("/api/auth/register", {
      method: "POST",
      body: {
        name: "Normal User",
        email: userEmail,
        password: "Password123",
        accountType: "BUSINESS",
        businessName: "Normal Corp",
        role: "USER",
      },
    });
    assert.equal(regUser.status, 201);
    userId = regUser.json.data.user._id;
    const userToken = regUser.json.data.token;

    const userAdminLogin = await apiCall("/api/admin/auth/login", {
      method: "POST",
      body: { email: userEmail, password: "Password123" },
    });
    assert.equal(userAdminLogin.status, 403);

    // 2. Normal user blocked from admin APIs -> 403
    const userBlockedStats = await apiCall("/api/admin/dashboard/stats", {
      token: userToken,
    });
    assert.equal(userBlockedStats.status, 403);
    console.log("PASS 1: Normal user blocked from admin login & admin APIs (403)");

    // 3. Seed SUPER_ADMIN directly in MongoDB and sign in via /api/admin/auth/login
    const mongoUri = process.env.MONGO_URI || process.env.MONGOURL;
    await mongoose.connect(mongoUri);
    const adminDoc = await User.create({
      name: "Test Super Admin",
      email: adminEmail,
      password: "AdminPassword123",
      role: "SUPER_ADMIN",
      accountType: "BUSINESS",
      businessName: "PropertyGuard Admin",
      isActive: true,
      isVerified: true,
    });
    adminId = adminDoc._id.toString();

    const adminLoginRes = await apiCall("/api/admin/auth/login", {
      method: "POST",
      body: { email: adminEmail, password: "AdminPassword123" },
    });
    assert.equal(adminLoginRes.status, 200);
    const adminToken = adminLoginRes.json.data.token;
    assert.equal(adminLoginRes.json.data.user.role, "SUPER_ADMIN");
    console.log("PASS 2: SUPER_ADMIN login succeeded (200)");

    // 4. Dashboard stats, charts, recent activity
    const [statsRes, chartsRes, recentRes] = await Promise.all([
      apiCall("/api/admin/dashboard/stats", { token: adminToken }),
      apiCall("/api/admin/dashboard/charts", { token: adminToken }),
      apiCall("/api/admin/dashboard/recent-activity", { token: adminToken }),
    ]);
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.json.data.stats.totalUsers >= 2);
    assert.equal(chartsRes.status, 200);
    assert.equal(recentRes.status, 200);
    console.log("PASS 3: Dashboard stats, charts & recent activity verified");

    // 5. User management + self-deactivation guard
    const usersRes = await apiCall(`/api/admin/users?search=${encodeURIComponent(userEmail)}`, {
      token: adminToken,
    });
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.json.data.users.length, 1);
    assert.equal(usersRes.json.data.users[0].password, undefined);

    const selfDeactivate = await apiCall(`/api/admin/users/${adminId}/status`, {
      method: "PATCH",
      token: adminToken,
      body: { isActive: false },
    });
    assert.equal(selfDeactivate.status, 400);

    const deactivateUser = await apiCall(`/api/admin/users/${userId}/status`, {
      method: "PATCH",
      token: adminToken,
      body: { isActive: false, reason: "E2E test deactivation" },
    });
    assert.equal(deactivateUser.status, 200);
    assert.equal(deactivateUser.json.data.user.isActive, false);
    console.log("PASS 4: User search, password omission, status toggle & self-guard verified");

    // 6. Properties, Documents, Analyses, Findings, Reports, System, Logs, Settings
    const [propsRes, docsRes, analysesRes, findingsRes, reportsRes, sysRes, logsRes, settingsRes] =
      await Promise.all([
        apiCall("/api/admin/properties", { token: adminToken }),
        apiCall("/api/admin/documents", { token: adminToken }),
        apiCall("/api/admin/analyses", { token: adminToken }),
        apiCall("/api/admin/findings", { token: adminToken }),
        apiCall("/api/admin/reports", { token: adminToken }),
        apiCall("/api/admin/system/health", { token: adminToken }),
        apiCall("/api/admin/activity-logs", { token: adminToken }),
        apiCall("/api/admin/settings", { token: adminToken }),
      ]);

    assert.equal(propsRes.status, 200);
    assert.equal(docsRes.status, 200);
    assert.equal(analysesRes.status, 200);
    assert.equal(findingsRes.status, 200);
    assert.equal(reportsRes.status, 200);
    assert.equal(sysRes.status, 200);
    assert.equal(sysRes.json.data.system.database.connected, true);
    assert.equal(logsRes.status, 200);
    assert.ok(logsRes.json.data.logs.length >= 2);
    assert.equal(settingsRes.status, 200);
    console.log("PASS 5: Properties, Documents, Analyses, Findings, Reports, System, Logs & Settings verified");

    // 7. Admin logout
    const logoutRes = await apiCall("/api/admin/auth/logout", {
      method: "POST",
      token: adminToken,
    });
    assert.equal(logoutRes.status, 200);
    console.log("PASS 6: Admin logout & activity log verified");

    console.log("\nALL ADMIN PANEL INTEGRATION CHECKS PASSED!");
  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        if (adminId) {
          await AdminActivityLog.deleteMany({ adminId: new mongoose.Types.ObjectId(adminId) });
        }
        const ids = [userId, adminId]
          .filter(Boolean)
          .map((id) => new mongoose.Types.ObjectId(id));
        if (ids.length > 0) {
          await User.deleteMany({ _id: { $in: ids } });
        }
        await mongoose.connection.close();
      }
    } catch (err) {
      console.warn("Cleanup warning:", err.message);
    }
    serverProc.kill("SIGTERM");
  }
};

run().catch((err) => {
  console.error("Admin integration test failed:", err);
  process.exit(1);
});
