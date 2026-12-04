import { generateStructuredJson } from "../config/ai.js";
import { DOCUMENT_TYPES } from "../utils/constants.js";

const MAX_CHARS_PER_CHUNK = 9000; // ~2,250 tokens -> stays safely under 8,000 TPM with prompt + maxTokens

const toCleanString = (val) => {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 && s.toLowerCase() !== "null" ? s : null;
};

const toCleanStringArray = (val) => {
  if (!Array.isArray(val)) return [];
  return [...new Set(val.map((item) => toCleanString(item)).filter(Boolean))];
};

const toValidDateOrNull = (val) => {
  const s = toCleanString(val);
  if (!s) return null;
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const toValidNumberOrNull = (val) => {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
};

const sanitizeConfidenceMap = (obj) => {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    const num = Number(val);
    if (Number.isFinite(num)) {
      cleaned[key] = Number(Math.min(1, Math.max(0, num)).toFixed(2));
    }
  }
  return cleaned;
};

const sanitizePageReferences = (arr, maxPage = 1) => {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && typeof item === "object" && item.fieldName)
    .map((item) => {
      const pageNum = Math.max(
        1,
        Math.min(maxPage || 1, Number(item.pageNumber) || 1)
      );
      return {
        fieldName: String(item.fieldName).trim(),
        pageNumber: pageNum,
        extractedValue: toCleanString(item.extractedValue),
        textSnippet: toCleanString(item.textSnippet)?.slice(0, 240) || null,
      };
    });
};

/**
 * Build a condensed representative text window that fits safely inside Groq's TPM limit.
 * For long multi-page deeds, keeps beginning pages (parties/recitals), middle/last pages (schedule/registration).
 */
const buildBoundedExtractionText = (rawText, pageTexts, maxChars = MAX_CHARS_PER_CHUNK) => {
  const fullText =
    rawText && rawText.trim().length > 0
      ? rawText.trim()
      : pageTexts.map((p) => `[Page ${p.pageNumber}]\n${p.text}`).join("\n\n").trim();

  if (fullText.length <= maxChars) {
    return fullText;
  }

  // Keep leading 55% (title, seller/buyer/owner, recitals) + trailing 45% (property schedule, area, survey, registration stamp)
  const headSize = Math.floor(maxChars * 0.55);
  const tailSize = maxChars - headSize - 40;
  return `${fullText.slice(0, headSize)}\n\n...[middle pages omitted for token budget]...\n\n${fullText.slice(-tailSize)}`;
};

/**
 * Extract structured Indian property document fields using Groq AI.
 * Strictly avoids fabricating missing values (returns null when absent).
 */
export const extractStructuredFields = async ({
  rawText,
  pageTexts = [],
  documentCategory = "OTHER",
  pageCount = 1,
}) => {
  const fullTextAvailable =
    (rawText && rawText.trim().length > 0) ||
    (Array.isArray(pageTexts) && pageTexts.some((p) => p.text?.trim()));

  if (!fullTextAvailable) {
    throw new Error("Insufficient OCR text available for AI extraction");
  }

  const systemPrompt = `Extract Indian real-estate facts ONLY from the OCR text.
Rules:
- Return valid JSON ONLY.
- Never invent missing values; use null (or [] for arrays).
- Dates: "YYYY-MM-DD" or null. propertyArea: number or null.
- Include source pageNumber (from [Page N]) and short verbatim textSnippet in pageReferences.
- fieldConfidence (0..1) reflects OCR/text clarity only.

JSON Schema:
{
  "documentCategory": "<one of ${DOCUMENT_TYPES.join(", ")}>",
  "ownerNames": [],
  "sellerNames": [],
  "buyerNames": [],
  "surveyNumber": null,
  "plotNumber": null,
  "khataNumber": null,
  "khasraNumber": null,
  "khatianNumber": null,
  "propertyArea": null,
  "areaUnit": null,
  "registrationNumber": null,
  "registrationDate": null,
  "documentDate": null,
  "issuingAuthority": null,
  "extractedFields": {
    "village": null,
    "talukOrTehsil": null,
    "district": null,
    "state": null,
    "considerationAmount": null,
    "encumbranceMentioned": null,
    "encumbranceDetails": null
  },
  "fieldConfidence": {},
  "pageReferences": [{"fieldName":"","pageNumber":1,"extractedValue":"","textSnippet":""}]
}`;

  let result;
  const charBudgets = [MAX_CHARS_PER_CHUNK, 5500, 3200];

  for (let i = 0; i < charBudgets.length; i += 1) {
    const boundedText = buildBoundedExtractionText(
      rawText,
      pageTexts,
      charBudgets[i]
    );
    const userPrompt = `Category: ${documentCategory} | Pages: ${pageCount}\n\n${boundedText}`;

    try {
      result = await generateStructuredJson({
        systemPrompt,
        userPrompt,
        temperature: 0.05,
        maxTokens: 1200,
      });
      break;
    } catch (err) {
      const isTooLarge =
        err?.status === 413 ||
        err?.status === 429 ||
        /rate_limit_exceeded|too large|tokens per minute/i.test(err?.message || "");
      if (isTooLarge && i < charBudgets.length - 1) {
        console.warn(
          `Groq request exceeded token budget at ${charBudgets[i]} chars; retrying with ${charBudgets[i + 1]} chars.`
        );
        continue;
      }
      throw err;
    }
  }

  const { data, model } = result;

  const resolvedCategory = DOCUMENT_TYPES.includes(data?.documentCategory)
    ? data.documentCategory
    : DOCUMENT_TYPES.includes(documentCategory)
    ? documentCategory
    : "OTHER";

  return {
    documentCategory: resolvedCategory,
    ownerNames: toCleanStringArray(data?.ownerNames),
    sellerNames: toCleanStringArray(data?.sellerNames),
    buyerNames: toCleanStringArray(data?.buyerNames),
    surveyNumber: toCleanString(data?.surveyNumber),
    plotNumber: toCleanString(data?.plotNumber),
    khataNumber: toCleanString(data?.khataNumber),
    khasraNumber: toCleanString(data?.khasraNumber),
    khatianNumber: toCleanString(data?.khatianNumber),
    propertyArea: toValidNumberOrNull(data?.propertyArea),
    areaUnit: toCleanString(data?.areaUnit),
    registrationNumber: toCleanString(data?.registrationNumber),
    registrationDate: toValidDateOrNull(data?.registrationDate),
    documentDate: toValidDateOrNull(data?.documentDate),
    issuingAuthority: toCleanString(data?.issuingAuthority),
    extractedFields:
      data?.extractedFields &&
      typeof data.extractedFields === "object" &&
      !Array.isArray(data.extractedFields)
        ? data.extractedFields
        : {},
    fieldConfidence: sanitizeConfidenceMap(data?.fieldConfidence),
    pageReferences: sanitizePageReferences(data?.pageReferences, pageCount),
    aiModel: model,
  };
};
