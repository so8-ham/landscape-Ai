import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import PDFDocument from "pdfkit";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const TEST_PORT = 5055;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

const createTestPdfBuffer = (lines) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4" });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.fontSize(12);
    lines.forEach((line) => doc.text(line).moveDown(0.5));
    doc.end();
  });

const waitForServerReady = async (timeoutMs = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.status === 200) {
        return await res.json();
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server did not become ready within timeout");
};

const apiCall = async (path, { method = "GET", token = null, body = null, formData = null } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null && !formData) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: formData ? formData : body !== null ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await res.json();
    return { status: res.status, headers: res.headers, json };
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, buffer: buf };
};

const run = async () => {
  const serverProc = spawn("node", ["server.js"], {
    env: { ...process.env, PORT: String(TEST_PORT), NODE_ENV: "development" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let serverLogs = "";
  serverProc.stdout.on("data", (d) => {
    serverLogs += d.toString();
  });
  serverProc.stderr.on("data", (d) => {
    serverLogs += d.toString();
  });

  const uniqueTag = Date.now();
  const emailA = `e2e_user_a_${uniqueTag}@example.com`;
  const emailB = `e2e_user_b_${uniqueTag}@example.com`;
  let userAId = null;
  let userBId = null;
  let propertyId = null;

  try {
    const health = await waitForServerReady();
    assert.equal(health.success, true);
    assert.equal(health.data.database.connected, true);
    console.log("PASS 1: GET /api/health");

    // 1. GET /
    const rootRes = await apiCall("/");
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.json.success, true);
    console.log("PASS 2: GET /");

    // 2. 404 check
    const notFoundRes = await apiCall("/api/nonexistent-route");
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.json.success, false);
    console.log("PASS 3: 404 handler");

    // 3. Register User A & User B
    const regA = await apiCall("/api/auth/register", {
      method: "POST",
      body: {
        name: "E2E User A",
        email: emailA,
        password: "Password123",
        accountType: "INDIVIDUAL",
      },
    });
    assert.equal(regA.status, 201, JSON.stringify(regA.json));
    let tokenA = regA.json.data.token;
    userAId = regA.json.data.user._id;
    assert.equal(regA.json.data.user.password, undefined);

    const regB = await apiCall("/api/auth/register", {
      method: "POST",
      body: {
        name: "E2E User B",
        email: emailB,
        password: "Password123",
        accountType: "BUSINESS",
        businessName: "Test Realty",
      },
    });
    assert.equal(regB.status, 201, JSON.stringify(regB.json));
    const tokenB = regB.json.data.token;
    userBId = regB.json.data.user._id;
    console.log("PASS 4: POST /api/auth/register");

    // 4. Unauthorized access without token
    const unauthMe = await apiCall("/api/auth/me");
    assert.equal(unauthMe.status, 401);

    // 5. GET /api/auth/me
    const meRes = await apiCall("/api/auth/me", { token: tokenA });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.json.data.user.email, emailA);
    console.log("PASS 5: GET /api/auth/me + 401 guard");

    // 6. PUT /api/auth/profile
    const profRes = await apiCall("/api/auth/profile", {
      method: "PUT",
      token: tokenA,
      body: { name: "E2E User A Updated", phone: "+919876543210" },
    });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.json.data.user.name, "E2E User A Updated");
    console.log("PASS 6: PUT /api/auth/profile");

    // 7. PUT /api/auth/change-password + POST /api/auth/login
    const chPass = await apiCall("/api/auth/change-password", {
      method: "PUT",
      token: tokenA,
      body: { currentPassword: "Password123", newPassword: "NewPassword456" },
    });
    assert.equal(chPass.status, 200);

    const loginRes = await apiCall("/api/auth/login", {
      method: "POST",
      body: { email: emailA, password: "NewPassword456" },
    });
    assert.equal(loginRes.status, 200, JSON.stringify(loginRes.json));
    tokenA = loginRes.json.data.token;
    console.log("PASS 7: PUT /api/auth/change-password & POST /api/auth/login");

    // 8. POST /api/auth/logout
    const logoutRes = await apiCall("/api/auth/logout", {
      method: "POST",
      token: tokenA,
    });
    assert.equal(logoutRes.status, 200);
    console.log("PASS 8: POST /api/auth/logout");

    // 9. POST /api/properties
    const createProp = await apiCall("/api/properties", {
      method: "POST",
      token: tokenA,
      body: {
        propertyName: "E2E Salt Lake Plot",
        propertyType: "Residential",
        ownershipType: "Freehold",
        state: "West Bengal",
        district: "North 24 Parganas",
        city: "Kolkata",
        fullAddress: "Plot 14, Sector V, Salt Lake, Kolkata 700091",
        pincode: "700091",
        surveyNumber: "104/2",
        area: 2400,
        areaUnit: "Square Feet",
        currentOwnerName: "Anita Sharma",
      },
    });
    assert.equal(createProp.status, 201, JSON.stringify(createProp.json));
    propertyId = createProp.json.data.property._id;
    console.log("PASS 9: POST /api/properties");

    // 10. GET /api/properties
    const listProps = await apiCall(
      "/api/properties?state=West%20Bengal&propertyType=Residential",
      { token: tokenA }
    );
    assert.equal(listProps.status, 200);
    assert.ok(listProps.json.data.properties.some((p) => p._id === propertyId));
    console.log("PASS 10: GET /api/properties");

    // 11. GET /api/properties/:id (owner & unauthorized user B)
    const getPropA = await apiCall(`/api/properties/${propertyId}`, { token: tokenA });
    assert.equal(getPropA.status, 200);
    const getPropB = await apiCall(`/api/properties/${propertyId}`, { token: tokenB });
    assert.equal(getPropB.status, 403);
    console.log("PASS 11: GET /api/properties/:id + 403 ownership check");

    // 12. PUT /api/properties/:id
    const updProp = await apiCall(`/api/properties/${propertyId}`, {
      method: "PUT",
      token: tokenA,
      body: { locality: "Sector V" },
    });
    assert.equal(updProp.status, 200);
    assert.equal(updProp.json.data.property.locality, "Sector V");
    console.log("PASS 12: PUT /api/properties/:id");

    // 13. Reject invalid file upload (.txt)
    const badForm = new FormData();
    badForm.append(
      "file",
      new Blob(["plain text spoof"], { type: "text/plain" }),
      "fake.txt"
    );
    const badUpload = await apiCall(`/api/properties/${propertyId}/documents`, {
      method: "POST",
      token: tokenA,
      formData: badForm,
    });
    assert.equal(badUpload.status, 400);
    console.log("PASS 13: Invalid file type rejected (400)");

    // 14. Upload 2 real generated PDF documents
    const saleDeedPdf = await createTestPdfBuffer([
      "REGISTERED SALE DEED",
      "Registration Number: REG-WB-2023-4410",
      "Document Date: 2023-05-10",
      "Registration Date: 2023-05-15",
      "Issuing Authority: Sub-Registrar Office Bidhannagar, Kolkata",
      "Seller: Mohan Lal Verma",
      "Buyer / Current Owner: Anita Sharma",
      "Property Survey Number: 104/2",
      "Total Property Area: 2400 Square Feet",
      "This property is sold free from all encumbrances and mortgages.",
    ]);

    const ecPdf = await createTestPdfBuffer([
      "ENCUMBRANCE CERTIFICATE",
      "Certificate Number: EC-2024-991",
      "Issuing Authority: Sub-Registrar Office Bidhannagar",
      "Owner Name: Vikram Das",
      "Survey Number: 104/2",
      "Property Area: 2800 Square Feet",
      "Subject to an active equitable mortgage charge with ABC Bank.",
    ]);

    const docForm1 = new FormData();
    docForm1.append("documentType", "SALE_DEED");
    docForm1.append(
      "file",
      new Blob([saleDeedPdf], { type: "application/pdf" }),
      "sale_deed.pdf"
    );
    const up1 = await apiCall(`/api/properties/${propertyId}/documents`, {
      method: "POST",
      token: tokenA,
      formData: docForm1,
    });
    assert.equal(up1.status, 201, JSON.stringify(up1.json));
    const docId1 = up1.json.data.documents[0]._id;

    const docForm2 = new FormData();
    docForm2.append("documentType", "ENCUMBRANCE_CERTIFICATE");
    docForm2.append(
      "file",
      new Blob([ecPdf], { type: "application/pdf" }),
      "encumbrance_certificate.pdf"
    );
    const up2 = await apiCall(`/api/properties/${propertyId}/documents`, {
      method: "POST",
      token: tokenA,
      formData: docForm2,
    });
    assert.equal(up2.status, 201, JSON.stringify(up2.json));
    const docId2 = up2.json.data.documents[0]._id;
    console.log("PASS 14: POST /api/properties/:id/documents (2 PDFs uploaded)");

    // 15. GET /api/properties/:id/documents
    const listDocs = await apiCall(`/api/properties/${propertyId}/documents`, {
      token: tokenA,
    });
    assert.equal(listDocs.status, 200);
    assert.equal(listDocs.json.data.count, 2);
    console.log("PASS 15: GET /api/properties/:id/documents");

    // 16. GET /api/documents/:id + PUT /api/documents/:id + GET /api/documents/:id/download
    const getDoc = await apiCall(`/api/documents/${docId1}`, { token: tokenA });
    assert.equal(getDoc.status, 200);
    const getDocForbidden = await apiCall(`/api/documents/${docId1}`, { token: tokenB });
    assert.equal(getDocForbidden.status, 403);

    const updDoc = await apiCall(`/api/documents/${docId1}`, {
      method: "PUT",
      token: tokenA,
      body: { documentType: "SALE_DEED" },
    });
    assert.equal(updDoc.status, 200);

    const dlDoc = await apiCall(`/api/documents/${docId1}/download`, { token: tokenA });
    assert.equal(dlDoc.status, 200);
    console.log("PASS 16: GET/PUT /api/documents/:id & GET /api/documents/:id/download");

    // 17. POST /api/documents/:id/extract (OCR + Groq)
    const ext1 = await apiCall(`/api/documents/${docId1}/extract`, {
      method: "POST",
      token: tokenA,
    });
    assert.equal(ext1.status, 201, JSON.stringify(ext1.json));
    const extractionId1 = ext1.json.data.extraction._id;
    assert.equal(ext1.json.data.extraction.status, "COMPLETED");
    console.log("PASS 17: POST /api/documents/:id/extract (OCR + Groq AI)");

    // 18. GET /api/documents/:id/extractions & GET /api/extractions/:id
    const listExt = await apiCall(`/api/documents/${docId1}/extractions`, {
      token: tokenA,
    });
    assert.equal(listExt.status, 200);
    assert.equal(listExt.json.data.count, 1);

    const getExt = await apiCall(`/api/extractions/${extractionId1}`, {
      token: tokenA,
    });
    assert.equal(getExt.status, 200);
    console.log("PASS 18: GET /api/documents/:id/extractions & GET /api/extractions/:id");

    // 19. POST /api/properties/:id/analyze (will auto-extract doc2 + compare + score + Groq summary)
    const analyzeRes = await apiCall(`/api/properties/${propertyId}/analyze`, {
      method: "POST",
      token: tokenA,
      body: { documentIds: [docId1, docId2] },
    });
    assert.equal(analyzeRes.status, 201, JSON.stringify(analyzeRes.json));
    const analysisId = analyzeRes.json.data.analysis._id;
    assert.equal(analyzeRes.json.data.analysis.analysisStatus, "COMPLETED");
    assert.ok(analyzeRes.json.data.analysis.riskScore > 0);
    console.log(
      `PASS 19: POST /api/properties/:id/analyze (riskScore=${analyzeRes.json.data.analysis.riskScore}, riskLevel=${analyzeRes.json.data.analysis.riskLevel}, findings=${analyzeRes.json.data.findings.length})`
    );

    // 20. GET /api/properties/:id/analyses, GET /api/analyses/:id, GET /api/analyses/:id/findings
    const propAnalyses = await apiCall(`/api/properties/${propertyId}/analyses`, {
      token: tokenA,
    });
    assert.equal(propAnalyses.status, 200);
    assert.equal(propAnalyses.json.data.count, 1);

    const getAnalysis = await apiCall(`/api/analyses/${analysisId}`, { token: tokenA });
    assert.equal(getAnalysis.status, 200);

    const getFindings = await apiCall(`/api/analyses/${analysisId}/findings`, {
      token: tokenA,
    });
    assert.equal(getFindings.status, 200);
    assert.ok(getFindings.json.data.count >= 1);
    console.log("PASS 20: Analysis history, status & findings routes");

    // 21. POST /api/analyses/:id/report & GET /api/reports/:id/download
    const genReport = await apiCall(`/api/analyses/${analysisId}/report`, {
      method: "POST",
      token: tokenA,
    });
    assert.equal(genReport.status, 200, JSON.stringify(genReport.json));

    const dlReport = await apiCall(`/api/reports/${analysisId}/download`, {
      token: tokenA,
    });
    assert.equal(dlReport.status, 200);
    assert.equal(dlReport.buffer.subarray(0, 5).toString("ascii"), "%PDF-");

    const dlReportForbidden = await apiCall(`/api/reports/${analysisId}/download`, {
      token: tokenB,
    });
    assert.equal(dlReportForbidden.status, 403);
    console.log("PASS 21: POST /api/analyses/:id/report & GET /api/reports/:id/download (valid PDF + 403 guard)");

    // 22. DELETE /api/documents/:id
    const delDoc = await apiCall(`/api/documents/${docId2}`, {
      method: "DELETE",
      token: tokenA,
    });
    assert.equal(delDoc.status, 200);
    console.log("PASS 22: DELETE /api/documents/:id");

    // 23. DELETE /api/properties/:id (safe archive first, then permanent force delete)
    const archProp = await apiCall(`/api/properties/${propertyId}`, {
      method: "DELETE",
      token: tokenA,
    });
    assert.equal(archProp.status, 200);
    assert.equal(archProp.json.data.archived, true);

    const forceDelProp = await apiCall(`/api/properties/${propertyId}?force=true`, {
      method: "DELETE",
      token: tokenA,
    });
    assert.equal(forceDelProp.status, 200);
    assert.equal(forceDelProp.json.data.archived, false);
    propertyId = null;
    console.log("PASS 23: DELETE /api/properties/:id (archive + force cleanup)");

    console.log("\nALL 25 ROUTES + AUTH/OWNERSHIP/VALIDATION CHECKS PASSED!");
  } catch (err) {
    console.error("Server logs:\n", serverLogs);
    throw err;
  } finally {
    // Clean up test users in MongoDB
    try {
      const mongoUri = process.env.MONGO_URI || process.env.MONGOURL;
      if (mongoUri && (userAId || userBId)) {
        await mongoose.connect(mongoUri);
        const db = mongoose.connection.db;
        if (propertyId) {
          const objPropId = new mongoose.Types.ObjectId(propertyId);
          await db.collection("findings").deleteMany({ propertyId: objPropId });
          await db.collection("analyses").deleteMany({ propertyId: objPropId });
          await db.collection("extractions").deleteMany({ propertyId: objPropId });
          await db.collection("documents").deleteMany({ propertyId: objPropId });
          await db.collection("properties").deleteOne({ _id: objPropId });
        }
        const userIds = [userAId, userBId]
          .filter(Boolean)
          .map((id) => new mongoose.Types.ObjectId(id));
        if (userIds.length > 0) {
          await db.collection("users").deleteMany({ _id: { $in: userIds } });
        }
        await mongoose.connection.close();
      }
    } catch (cleanupErr) {
      console.warn("Cleanup warning:", cleanupErr.message);
    }

    serverProc.kill("SIGTERM");
    if (process.exitCode && process.exitCode !== 0) {
      console.error("Server logs:\n", serverLogs);
    }
  }
};

run().catch((err) => {
  console.error("E2E Route Test Failed:", err);
  process.exit(1);
});
