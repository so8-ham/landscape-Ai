import test from "node:test";
import assert from "node:assert/strict";

import {
  comparePropertyExtractions,
  convertAreaToSqFt,
  normalizeIdentifier,
  normalizePersonName,
} from "../services/comparisonService.js";
import {
  calculatePrototypeRiskScore,
  mapScoreToRiskLevel,
} from "../services/riskScoringService.js";
import { parseJsonSafely } from "../config/ai.js";
import { generateToken, verifyToken } from "../utils/generateToken.js";
import { generateDueDiligencePdfBuffer } from "../services/pdfReportService.js";

// Verify all route/controller/service/model modules resolve without broken imports
import "../routes/authRoutes.js";
import "../routes/propertyRoutes.js";
import "../routes/documentRoutes.js";
import "../routes/extractionRoutes.js";
import "../routes/analysisRoutes.js";
import "../routes/reportRoutes.js";
import "../services/ocrService.js";
import "../services/documentClassificationService.js";
import "../services/aiExtractionService.js";

test("normalizeIdentifier normalizes formatting differences cleanly", () => {
  assert.equal(normalizeIdentifier("Sy. No. 42/A"), "42/A");
  assert.equal(normalizeIdentifier("Survey Number: 42 - A"), "42A");
  assert.equal(normalizeIdentifier("  plot no. 12 "), "12");
});

test("normalizePersonName strips honorifics without erasing distinct names", () => {
  assert.equal(normalizePersonName("Shri Ramesh Kumar"), "ramesh kumar");
  assert.equal(normalizePersonName("Mr. R. Kumar"), "r kumar");
  assert.notEqual(
    normalizePersonName("R. Kumar"),
    normalizePersonName("Ramesh Kumar")
  );
});

test("convertAreaToSqFt converts standard units and blocks state-dependent Bigha", () => {
  const sqft = convertAreaToSqFt(1000, "Square Feet");
  assert.equal(sqft.convertible, true);
  assert.equal(sqft.sqFt, 1000);

  const acre = convertAreaToSqFt(1, "Acres");
  assert.equal(acre.convertible, true);
  assert.equal(acre.sqFt, 43560);

  const bigha = convertAreaToSqFt(2, "Bigha");
  assert.equal(bigha.convertible, false);
});

test("calculatePrototypeRiskScore deduplicates findings, enforces weights, and caps at 100", () => {
  const findings = [
    {
      dedupKey: "OWNER_MISMATCH:ownerNames",
      findingType: "OWNER_MISMATCH",
      severity: "HIGH",
      title: "Owner mismatch",
      recommendation: "Check owner",
    },
    {
      dedupKey: "OWNER_MISMATCH:ownerNames",
      findingType: "OWNER_MISMATCH",
      severity: "HIGH",
      title: "Owner mismatch duplicate",
    },
    {
      dedupKey: "POSSIBLE_ENCUMBRANCE_INDICATOR:doc1",
      findingType: "POSSIBLE_ENCUMBRANCE_INDICATOR",
      severity: "CRITICAL",
      title: "Mortgage indicator",
    },
  ];

  const result = calculatePrototypeRiskScore(findings);
  assert.equal(result.totalFindings, 2);
  assert.equal(result.highRiskCount, 1);
  assert.equal(result.criticalRiskCount, 1);
  assert.equal(result.riskScore, 50);
  assert.equal(result.riskLevel, "HIGH");
  assert.equal(mapScoreToRiskLevel(0), "LOW");
  assert.equal(mapScoreToRiskLevel(25), "MODERATE");
  assert.equal(mapScoreToRiskLevel(65), "HIGH");
  assert.equal(mapScoreToRiskLevel(95), "CRITICAL");
});

test("comparePropertyExtractions handles legitimate transfer chain with 0 findings", async () => {
  const property = {
    propertyName: "Green Villa Plot",
    currentOwnerName: "Anita Sharma",
    surveyNumber: "104/2",
    area: 2400,
    areaUnit: "Square Feet",
  };

  const documents = [
    { _id: "doc1", documentType: "SALE_DEED" },
    { _id: "doc2", documentType: "ENCUMBRANCE_CERTIFICATE" },
  ];

  const extractions = [
    {
      documentId: "doc1",
      documentCategory: "SALE_DEED",
      sellerNames: ["Mohan Verma"],
      buyerNames: ["Anita Sharma"],
      ownerNames: ["Anita Sharma"],
      surveyNumber: "Sy. No. 104/2",
      propertyArea: 222.967,
      areaUnit: "Square Metres",
      registrationNumber: "REG-2023-8891",
      registrationDate: new Date("2023-06-15"),
      documentDate: new Date("2023-06-10"),
      fieldConfidence: { ownerNames: 0.92, surveyNumber: 0.95 },
      pageReferences: [],
      rawText: "This property is free from all encumbrances.",
    },
    {
      documentId: "doc2",
      documentCategory: "ENCUMBRANCE_CERTIFICATE",
      ownerNames: ["Anita Sharma"],
      surveyNumber: "104/2",
      propertyArea: 2400,
      areaUnit: "Square Feet",
      fieldConfidence: { ownerNames: 0.9, surveyNumber: 0.91 },
      pageReferences: [],
      rawText: "Nil encumbrance certificate for survey 104/2.",
    },
  ];

  const { findings } = await comparePropertyExtractions({
    property,
    documents,
    extractions,
  });

  assert.equal(findings.length, 0);
});

test("comparePropertyExtractions flags owner mismatch, area mismatch, missing EC, and encumbrance indicator", async () => {
  const property = {
    propertyName: "River View Plot",
    currentOwnerName: "Suresh Sen",
    surveyNumber: "88/B",
    area: 1500,
    areaUnit: "Square Feet",
  };

  const documents = [{ _id: "doc1", documentType: "SALE_DEED" }];

  const extractions = [
    {
      documentId: "doc1",
      documentCategory: "SALE_DEED",
      ownerNames: ["Vikram Das"],
      buyerNames: ["Vikram Das"],
      surveyNumber: "88/B",
      propertyArea: 2200,
      areaUnit: "Square Feet",
      registrationNumber: "REG-99",
      fieldConfidence: { ownerNames: 0.9 },
      pageReferences: [],
      pageTexts: [
        {
          pageNumber: 1,
          text: "Subject to an active equitable mortgage with State Bank.",
        },
      ],
      rawText: "Subject to an active equitable mortgage with State Bank.",
    },
  ];

  const { findings } = await comparePropertyExtractions({
    property,
    documents,
    extractions,
  });

  const types = new Set(findings.map((f) => f.findingType));
  assert.equal(types.has("MISSING_DOCUMENT"), true);
  assert.equal(types.has("OWNER_MISMATCH"), true);
  assert.equal(types.has("AREA_MISMATCH"), true);
  assert.equal(types.has("POSSIBLE_ENCUMBRANCE_INDICATOR"), true);
});

test("parseJsonSafely parses fenced JSON and rejects malformed output", () => {
  const parsed = parseJsonSafely('```json\n{"documentCategory":"SALE_DEED"}\n```');
  assert.equal(parsed.documentCategory, "SALE_DEED");

  assert.throws(() => parseJsonSafely("not json at all"), /malformed/i);
});

test("generateToken and verifyToken round-trip user payload", () => {
  process.env.JWT_API_KEY = "test_secret_key_for_unit_tests_only";
  const token = generateToken("507f1f77bcf86cd799439011", "USER");
  const decoded = verifyToken(token);
  assert.equal(decoded.id, "507f1f77bcf86cd799439011");
  assert.equal(decoded.role, "USER");
});

test("generateDueDiligencePdfBuffer creates a valid multi-section PDF buffer", async () => {
  const pdfBuffer = await generateDueDiligencePdfBuffer({
    reportNumber: "REP-ANL-TEST-001",
    generatedAt: new Date("2026-12-01T10:00:00Z"),
    user: { name: "Test User", email: "test@example.com", accountType: "INDIVIDUAL" },
    property: {
      propertyName: "Test Property",
      propertyType: "Residential",
      state: "West Bengal",
      district: "Kolkata",
      fullAddress: "123 Test Street, Kolkata",
    },
    documents: [
      {
        documentName: "sale_deed.pdf",
        documentType: "SALE_DEED",
        pageCount: 3,
        ocrStatus: "COMPLETED",
      },
    ],
    analysis: {
      analysisNumber: "ANL-TEST-001",
      riskScore: 30,
      riskLevel: "MODERATE",
      totalFindings: 1,
      criticalRiskCount: 0,
      highRiskCount: 1,
      mediumRiskCount: 1,
      lowRiskCount: 0,
      comparisonSummary: "Test comparison summary.",
      aiSummary: "Test AI summary.",
      recommendations: ["Verify with Sub-Registrar."],
    },
    findings: [
      {
        findingType: "OWNER_MISMATCH",
        category: "Ownership",
        title: "Owner mismatch",
        description: "Test description.",
        severity: "HIGH",
        scoreContribution: 20,
        expectedValue: "A",
        detectedValue: "B",
        evidence: [{ pageNumber: 1, extractedValue: "B", textSnippet: "Owner B" }],
        recommendation: "Check original deed.",
      },
    ],
  });

  assert.equal(Buffer.isBuffer(pdfBuffer), true);
  assert.equal(pdfBuffer.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.ok(pdfBuffer.length > 1000);
});
