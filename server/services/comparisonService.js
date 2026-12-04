import { generateStructuredJson } from "../config/ai.js";

// Standard unit conversion factors to Square Feet.
// State-dependent units like "Bigha" are intentionally excluded from automatic conversion.
const AREA_TO_SQFT = {
  "square feet": 1,
  "sq ft": 1,
  sqft: 1,
  "sq.ft": 1,
  "square metres": 10.7639104,
  "square meters": 10.7639104,
  sqmt: 10.7639104,
  sqm: 10.7639104,
  "sq.m": 10.7639104,
  acres: 43560,
  acre: 43560,
  hectares: 107639.104,
  hectare: 107639.104,
  cents: 435.6,
  cent: 435.6,
  guntha: 1089,
  gunta: 1089,
};

export const normalizeWhitespace = (val) => {
  if (val === null || val === undefined) return "";
  return String(val).replace(/\s+/g, " ").trim();
};

export const normalizeIdentifier = (val) => {
  const s = normalizeWhitespace(val).toUpperCase();
  if (!s) return "";
  return s
    .replace(
      /^(SURVEY|SY\.?|PLOT|KHATA|KHASRA|KHATIAN|REG\.?|REGISTRATION)\s*(NO\.?|NUMBER)?\s*[:\-#]?\s*/i,
      ""
    )
    .replace(/[\s\-_.:]+/g, "")
    .trim();
};

export const normalizePersonName = (name) => {
  return normalizeWhitespace(name)
    .toLowerCase()
    .replace(/\b(shri|smt|mr|mrs|ms|dr|late|s\/o|d\/o|w\/o|c\/o)\b\.?/gi, "")
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Checks whether two names look like an abbreviation/partial match (e.g., "R. Kumar" vs "Ramesh Kumar")
 * rather than clearly identical or clearly different names.
 */
const isAmbiguousNameSimilarity = (nameA, nameB) => {
  const tokensA = normalizePersonName(nameA).split(" ").filter(Boolean);
  const tokensB = normalizePersonName(nameB).split(" ").filter(Boolean);
  if (tokensA.length === 0 || tokensB.length === 0) return false;

  const lastA = tokensA[tokensA.length - 1];
  const lastB = tokensB[tokensB.length - 1];
  if (lastA !== lastB) return false;

  const firstA = tokensA[0];
  const firstB = tokensB[0];
  return (
    (firstA.length === 1 && firstB.startsWith(firstA)) ||
    (firstB.length === 1 && firstA.startsWith(firstB))
  );
};

export const convertAreaToSqFt = (value, unit) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return { convertible: false, sqFt: null, unit: unit || null };
  }
  const normalizedUnit = normalizeWhitespace(unit || "").toLowerCase();
  const factor = AREA_TO_SQFT[normalizedUnit];
  if (!factor) {
    return { convertible: false, sqFt: null, unit: unit || null };
  }
  return {
    convertible: true,
    sqFt: Number(value) * factor,
    unit: normalizedUnit,
  };
};

const findPageEvidence = (extraction, fieldName, fallbackValue = null) => {
  const ref = (extraction.pageReferences || []).find(
    (r) => r.fieldName === fieldName
  );
  return {
    documentId: extraction.documentId?._id || extraction.documentId,
    pageNumber: ref?.pageNumber || 1,
    fieldName,
    extractedValue:
      ref?.extractedValue ||
      (fallbackValue !== null && fallbackValue !== undefined
        ? String(fallbackValue)
        : null),
    textSnippet: ref?.textSnippet || null,
    confidence:
      typeof extraction.fieldConfidence?.[fieldName] === "number"
        ? extraction.fieldConfidence[fieldName]
        : null,
  };
};

const formatDateShort = (d) => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 10);
};

/**
 * Check for encumbrance/lien keywords in OCR text while avoiding false positives
 * on standard "no encumbrance" / "free from encumbrance" clauses.
 */
const detectEncumbranceIndicators = (extraction) => {
  const hits = [];
  const raw = extraction.rawText || "";

  if (extraction.extractedFields?.encumbranceMentioned === true) {
    hits.push({
      term: "AI-extracted encumbrance flag",
      snippet:
        extraction.extractedFields?.encumbranceDetails ||
        "Encumbrance mentioned in document fields",
      pageNumber: 1,
    });
  }

  const riskPatterns = [
    /\b(mortgage[d]?|equitable mortgage)\b/i,
    /\b(hypothecation|lien\s+marked|charge\s+created)\b/i,
    /\b(court\s+stay|injunction|attachment\s+order|pending\s+litigation|lis\s+pendens)\b/i,
    /\b(unpaid\s+loan|outstanding\s+dues)\b/i,
  ];

  const negationPattern =
    /\b(no|nil|free\s+from|without\s+any)\s+(encumbrance|mortgage|charge|lien|litigation|attachment)/i;

  const pages =
    extraction.pageTexts && extraction.pageTexts.length > 0
      ? extraction.pageTexts
      : [{ pageNumber: 1, text: raw }];

  for (const page of pages) {
    const text = page.text || "";
    for (const regex of riskPatterns) {
      const match = text.match(regex);
      if (match) {
        const idx = match.index || 0;
        const snippet = text
          .slice(Math.max(0, idx - 60), Math.min(text.length, idx + 120))
          .replace(/\s+/g, " ")
          .trim();

        if (!negationPattern.test(snippet)) {
          hits.push({
            term: match[0],
            snippet,
            pageNumber: page.pageNumber || 1,
          });
          break;
        }
      }
    }
  }

  return hits;
};

/**
 * Compare extracted fields across all documents for one property and produce
 * deduplicated, evidence-backed finding drafts.
 */
export const comparePropertyExtractions = async ({
  property,
  documents,
  extractions,
}) => {
  const findings = [];
  const addedKeys = new Set();

  const addFinding = (finding) => {
    if (finding.dedupKey && addedKeys.has(finding.dedupKey)) return;
    if (finding.dedupKey) addedKeys.add(finding.dedupKey);
    findings.push(finding);
  };

  // 1. Check essential document coverage
  const docTypesPresent = new Set(
    documents.map((d) => d.documentType).filter(Boolean)
  );
  extractions.forEach((ext) => {
    if (ext.documentCategory) docTypesPresent.add(ext.documentCategory);
  });

  if (
    !docTypesPresent.has("SALE_DEED") &&
    !docTypesPresent.has("TITLE_DEED")
  ) {
    addFinding({
      dedupKey: "MISSING_DOCUMENT:TITLE_OR_SALE_DEED",
      findingType: "MISSING_DOCUMENT",
      category: "Document",
      title: "Primary title or sale deed not provided",
      description:
        "Neither a Sale Deed nor a Title Deed was found among the analysed documents. Primary ownership transfer records are essential for preliminary review.",
      severity: "HIGH",
      affectedDocumentIds: [],
      fieldName: "documentType",
      expectedValue: "SALE_DEED or TITLE_DEED",
      detectedValue: Array.from(docTypesPresent).join(", ") || "None",
      evidence: [],
      confidence: 0.95,
      recommendation:
        "Upload the registered Sale Deed or Title Deed for complete title chain verification.",
    });
  }

  if (!docTypesPresent.has("ENCUMBRANCE_CERTIFICATE")) {
    addFinding({
      dedupKey: "MISSING_DOCUMENT:ENCUMBRANCE_CERTIFICATE",
      findingType: "MISSING_DOCUMENT",
      category: "Encumbrance",
      title: "Encumbrance Certificate (EC) is missing",
      description:
        "No Encumbrance Certificate was included in the document set. Without an EC, registered charges, mortgages, or prior transfers cannot be reviewed.",
      severity: "MEDIUM",
      affectedDocumentIds: [],
      fieldName: "documentType",
      expectedValue: "ENCUMBRANCE_CERTIFICATE",
      detectedValue: Array.from(docTypesPresent).join(", ") || "None",
      evidence: [],
      confidence: 0.95,
      recommendation:
        "Obtain and upload a recent Encumbrance Certificate (covering 13–30 years) from the Sub-Registrar office.",
    });
  }

  // 2. Compare identifier fields across documents & against Property metadata
  const identifierFields = [
    { key: "surveyNumber", label: "Survey Number", findingType: "SURVEY_NUMBER_MISMATCH" },
    { key: "plotNumber", label: "Plot Number", findingType: "SURVEY_NUMBER_MISMATCH" },
    { key: "khataNumber", label: "Khata Number", findingType: "SURVEY_NUMBER_MISMATCH" },
    { key: "khasraNumber", label: "Khasra Number", findingType: "SURVEY_NUMBER_MISMATCH" },
    { key: "khatianNumber", label: "Khatian Number", findingType: "SURVEY_NUMBER_MISMATCH" },
  ];

  let anyIdentifierFound = false;

  for (const idField of identifierFields) {
    const observations = [];

    if (property[idField.key]) {
      observations.push({
        source: "PROPERTY_RECORD",
        rawValue: property[idField.key],
        normValue: normalizeIdentifier(property[idField.key]),
        extraction: null,
      });
    }

    for (const ext of extractions) {
      if (ext[idField.key]) {
        anyIdentifierFound = true;
        observations.push({
          source: "DOCUMENT",
          rawValue: ext[idField.key],
          normValue: normalizeIdentifier(ext[idField.key]),
          extraction: ext,
        });
      }
    }

    const distinctNorms = [...new Set(observations.map((o) => o.normValue).filter(Boolean))];
    if (distinctNorms.length > 1) {
      const docObservations = observations.filter((o) => o.extraction);
      addFinding({
        dedupKey: `${idField.findingType}:${idField.key}`,
        findingType: idField.findingType,
        category: "Identity",
        title: `${idField.label} mismatch across records`,
        description: `Conflicting ${idField.label} values were detected: ${observations
          .map((o) => `'${o.rawValue}'`)
          .join(" vs ")}.`,
        severity: "HIGH",
        affectedDocumentIds: docObservations.map(
          (o) => o.extraction.documentId?._id || o.extraction.documentId
        ),
        fieldName: idField.key,
        expectedValue: observations[0].rawValue,
        detectedValue: observations.slice(1).map((o) => o.rawValue).join(" | "),
        evidence: docObservations.map((o) =>
          findPageEvidence(o.extraction, idField.key, o.rawValue)
        ),
        confidence: 0.9,
        recommendation: `Verify the exact ${idField.label} against original revenue and registration records.`,
      });
    }
  }

  if (!anyIdentifierFound) {
    addFinding({
      dedupKey: "MISSING_INFORMATION:PROPERTY_IDENTIFIERS",
      findingType: "MISSING_INFORMATION",
      category: "Identity",
      title: "No land/plot identifier extracted from documents",
      description:
        "Survey, Plot, Khata, Khasra, or Khatian numbers could not be extracted from the uploaded documents.",
      severity: "MEDIUM",
      affectedDocumentIds: extractions.map(
        (e) => e.documentId?._id || e.documentId
      ),
      fieldName: "surveyNumber",
      expectedValue: "At least one land identifier",
      detectedValue: "None",
      evidence: [],
      confidence: 0.85,
      recommendation:
        "Ensure clear scans of schedule/boundary pages are uploaded so survey or plot numbers can be verified.",
    });
  }

  // 3. Compare Owner Names (considering chronological transfers!)
  const sortedExtractions = [...extractions].sort((a, b) => {
    const dateA = a.registrationDate || a.documentDate || a.createdAt;
    const dateB = b.registrationDate || b.documentDate || b.createdAt;
    return new Date(dateA) - new Date(dateB);
  });

  // Check if earlier deed buyer became later deed seller/owner (legitimate transfer chain)
  const transferredAwayOwners = new Set();
  for (let i = 0; i < sortedExtractions.length - 1; i += 1) {
    const earlier = sortedExtractions[i];
    const later = sortedExtractions[i + 1];
    const earlierBuyers = (earlier.buyerNames || []).map(normalizePersonName);
    const laterSellers = (later.sellerNames || []).map(normalizePersonName);
    const laterBuyers = (later.buyerNames || []).map(normalizePersonName);

    if (
      earlierBuyers.some((b) => laterSellers.includes(b)) &&
      laterBuyers.length > 0
    ) {
      (earlier.sellerNames || []).forEach((s) =>
        transferredAwayOwners.add(normalizePersonName(s))
      );
      earlierBuyers.forEach((b) => transferredAwayOwners.add(b));
    }
  }

  const activeOwnerEntries = [];
  for (const ext of sortedExtractions) {
    const candidateOwners =
      ext.buyerNames && ext.buyerNames.length > 0 && (ext.documentCategory === "SALE_DEED" || ext.documentCategory === "TITLE_DEED")
        ? ext.buyerNames
        : ext.ownerNames || [];

    for (const rawOwner of candidateOwners) {
      const norm = normalizePersonName(rawOwner);
      if (norm && !transferredAwayOwners.has(norm)) {
        activeOwnerEntries.push({ rawOwner, norm, extraction: ext });
      }
    }
  }

  if (property.currentOwnerName) {
    const propOwnerNorm = normalizePersonName(property.currentOwnerName);
    const distinctDocOwners = [
      ...new Set(activeOwnerEntries.map((o) => o.norm)),
    ];

    if (distinctDocOwners.length > 0 && !distinctDocOwners.includes(propOwnerNorm)) {
      const anyAmbiguous = activeOwnerEntries.some((o) =>
        isAmbiguousNameSimilarity(property.currentOwnerName, o.rawOwner)
      );

      addFinding({
        dedupKey: anyAmbiguous
          ? "MANUAL_REVIEW_REQUIRED:ownerNames"
          : "OWNER_MISMATCH:ownerNames",
        findingType: anyAmbiguous ? "MANUAL_REVIEW_REQUIRED" : "OWNER_MISMATCH",
        category: "Ownership",
        title: anyAmbiguous
          ? "Potential owner name variation requires manual verification"
          : "Current owner name mismatch across property and documents",
        description: anyAmbiguous
          ? `Supplied owner name '${property.currentOwnerName}' appears partially similar to '${activeOwnerEntries[0].rawOwner}' (initial/abbreviation difference). Do not assume they are the same individual without ID verification.`
          : `Supplied owner name '${property.currentOwnerName}' does not match owner/buyer names found in documents (${[
              ...new Set(activeOwnerEntries.map((o) => o.rawOwner)),
            ].join(", ")}).`,
        severity: anyAmbiguous ? "MEDIUM" : "HIGH",
        affectedDocumentIds: [
          ...new Set(
            activeOwnerEntries.map(
              (o) => o.extraction.documentId?._id || o.extraction.documentId
            )
          ),
        ],
        fieldName: "ownerNames",
        expectedValue: property.currentOwnerName,
        detectedValue: [
          ...new Set(activeOwnerEntries.map((o) => o.rawOwner)),
        ].join(" | "),
        evidence: activeOwnerEntries
          .slice(0, 4)
          .map((o) =>
            findPageEvidence(o.extraction, "ownerNames", o.rawOwner)
          ),
        confidence: 0.85,
        recommendation:
          "Cross-verify owner identity with government-issued photo ID and latest mutation/title records.",
      });
    }
  }

  // Compare active owner names across multiple documents
  const uniqueDocOwnerNorms = [
    ...new Set(activeOwnerEntries.map((o) => o.norm)),
  ];
  if (uniqueDocOwnerNorms.length > 1) {
    const first = activeOwnerEntries[0];
    const second = activeOwnerEntries.find((o) => o.norm !== first.norm);
    const ambiguous = isAmbiguousNameSimilarity(
      first.rawOwner,
      second.rawOwner
    );

    addFinding({
      dedupKey: ambiguous
        ? "MANUAL_REVIEW_REQUIRED:crossDocOwnerNames"
        : "OWNER_MISMATCH:crossDocOwnerNames",
      findingType: ambiguous ? "MANUAL_REVIEW_REQUIRED" : "OWNER_MISMATCH",
      category: "Ownership",
      title: ambiguous
        ? "Owner name spelling/initial variation across documents"
        : "Conflicting owner names across documents",
      description: `Different owner names were extracted across documents: '${first.rawOwner}' vs '${second.rawOwner}'.`,
      severity: ambiguous ? "MEDIUM" : "CRITICAL",
      affectedDocumentIds: [
        ...new Set(
          activeOwnerEntries.map(
            (o) => o.extraction.documentId?._id || o.extraction.documentId
          )
        ),
      ],
      fieldName: "ownerNames",
      expectedValue: first.rawOwner,
      detectedValue: second.rawOwner,
      evidence: [
        findPageEvidence(first.extraction, "ownerNames", first.rawOwner),
        findPageEvidence(second.extraction, "ownerNames", second.rawOwner),
      ],
      confidence: 0.88,
      recommendation:
        "Verify whether the discrepancy is due to an unrecorded transfer, co-ownership, or spelling variation in official records.",
    });
  } else if (activeOwnerEntries.length === 0) {
    addFinding({
      dedupKey: "MISSING_INFORMATION:ownerNames",
      findingType: "MISSING_INFORMATION",
      category: "Ownership",
      title: "Owner names could not be extracted",
      description:
        "No owner or buyer names were reliably extracted from the analysed documents.",
      severity: "MEDIUM",
      affectedDocumentIds: extractions.map(
        (e) => e.documentId?._id || e.documentId
      ),
      fieldName: "ownerNames",
      expectedValue: "Owner name(s)",
      detectedValue: "None",
      evidence: [],
      confidence: 0.8,
      recommendation:
        "Review the original documents manually to confirm current ownership.",
    });
  }

  // 4. Compare Property Area (with unit conversion & Bigha protection)
  const areaObservations = [];
  if (property.area !== null && property.area !== undefined && property.areaUnit) {
    areaObservations.push({
      rawLabel: `${property.area} ${property.areaUnit}`,
      ...convertAreaToSqFt(property.area, property.areaUnit),
      extraction: null,
    });
  }

  for (const ext of extractions) {
    if (ext.propertyArea !== null && ext.propertyArea !== undefined && ext.areaUnit) {
      areaObservations.push({
        rawLabel: `${ext.propertyArea} ${ext.areaUnit}`,
        ...convertAreaToSqFt(ext.propertyArea, ext.areaUnit),
        extraction: ext,
      });
    }
  }

  const convertibleAreas = areaObservations.filter((a) => a.convertible);
  const nonConvertibleAreas = areaObservations.filter((a) => !a.convertible);

  if (nonConvertibleAreas.length > 0 && areaObservations.length > 1) {
    const distinctRawUnits = [
      ...new Set(areaObservations.map((a) => (a.unit || "").toLowerCase())),
    ];
    if (distinctRawUnits.length > 1) {
      addFinding({
        dedupKey: "MANUAL_REVIEW_REQUIRED:propertyAreaUnit",
        findingType: "MANUAL_REVIEW_REQUIRED",
        category: "Area",
        title: "Region-dependent area unit requires manual conversion",
        description: `Documents express area in mixed units including '${nonConvertibleAreas
          .map((a) => a.rawLabel)
          .join(", ")}', which cannot be safely compared without state/district conversion factors.`,
        severity: "LOW",
        affectedDocumentIds: areaObservations
          .filter((a) => a.extraction)
          .map((a) => a.extraction.documentId?._id || a.extraction.documentId),
        fieldName: "propertyArea",
        expectedValue: areaObservations[0].rawLabel,
        detectedValue: areaObservations.slice(1).map((a) => a.rawLabel).join(" | "),
        evidence: areaObservations
          .filter((a) => a.extraction)
          .map((a) => findPageEvidence(a.extraction, "propertyArea", a.rawLabel)),
        confidence: 0.85,
        recommendation:
          "Confirm local regional conversion standards (e.g., local Bigha/Katha ratio) against the revenue record.",
      });
    }
  }

  if (convertibleAreas.length > 1) {
    const base = convertibleAreas[0];
    const mismatched = convertibleAreas.find(
      (a) => Math.abs(a.sqFt - base.sqFt) / Math.max(base.sqFt, 1) > 0.02
    );

    if (mismatched) {
      addFinding({
        dedupKey: "AREA_MISMATCH:propertyArea",
        findingType: "AREA_MISMATCH",
        category: "Area",
        title: "Property area discrepancy detected across records",
        description: `Area mismatch after unit conversion: '${base.rawLabel}' (~${base.sqFt.toFixed(
          2
        )} sq ft) vs '${mismatched.rawLabel}' (~${mismatched.sqFt.toFixed(
          2
        )} sq ft).`,
        severity: "HIGH",
        affectedDocumentIds: convertibleAreas
          .filter((a) => a.extraction)
          .map((a) => a.extraction.documentId?._id || a.extraction.documentId),
        fieldName: "propertyArea",
        expectedValue: base.rawLabel,
        detectedValue: mismatched.rawLabel,
        evidence: convertibleAreas
          .filter((a) => a.extraction)
          .map((a) => findPageEvidence(a.extraction, "propertyArea", a.rawLabel)),
        confidence: 0.9,
        recommendation:
          "Verify exact plot dimensions via a physical measurement survey and official revenue map.",
      });
    }
  }

  // 5. Registration details & Document date checks
  const deedExtractions = extractions.filter(
    (e) =>
      e.documentCategory === "SALE_DEED" ||
      e.documentCategory === "TITLE_DEED"
  );

  for (const ext of deedExtractions) {
    if (!ext.registrationNumber) {
      addFinding({
        dedupKey: `MISSING_INFORMATION:registrationNumber:${ext.documentId?._id || ext.documentId}`,
        findingType: "MISSING_INFORMATION",
        category: "Registration",
        title: "Registration number missing on deed",
        description:
          "A Sale Deed or Title Deed was analysed, but no Sub-Registrar registration number was extracted.",
        severity: "HIGH",
        affectedDocumentIds: [ext.documentId?._id || ext.documentId],
        fieldName: "registrationNumber",
        expectedValue: "Valid registration number",
        detectedValue: "Missing",
        evidence: [findPageEvidence(ext, "registrationNumber", "Missing")],
        confidence: 0.85,
        recommendation:
          "Verify whether the deed is duly registered at the Sub-Registrar office.",
      });
    }

    if (ext.registrationDate && ext.documentDate) {
      const regTime = new Date(ext.registrationDate).getTime();
      const docTime = new Date(ext.documentDate).getTime();
      if (regTime + 24 * 60 * 60 * 1000 < docTime) {
        addFinding({
          dedupKey: `DOCUMENT_DATE_INCONSISTENCY:${ext.documentId?._id || ext.documentId}`,
          findingType: "DOCUMENT_DATE_INCONSISTENCY",
          category: "Registration",
          title: "Registration date precedes document execution date",
          description: `Registration date (${formatDateShort(
            ext.registrationDate
          )}) is earlier than the document date (${formatDateShort(
            ext.documentDate
          )}).`,
          severity: "HIGH",
          affectedDocumentIds: [ext.documentId?._id || ext.documentId],
          fieldName: "registrationDate",
          expectedValue: `On or after ${formatDateShort(ext.documentDate)}`,
          detectedValue: formatDateShort(ext.registrationDate),
          evidence: [
            findPageEvidence(
              ext,
              "registrationDate",
              formatDateShort(ext.registrationDate)
            ),
          ],
          confidence: 0.9,
          recommendation:
            "Inspect the original stamped registration endorsement page for possible OCR error or date discrepancy.",
        });
      }
    }
  }

  // Registration number conflict across documents of the same category/date
  const regNumbers = extractions
    .filter((e) => e.registrationNumber)
    .map((e) => ({
      raw: e.registrationNumber,
      norm: normalizeIdentifier(e.registrationNumber),
      category: e.documentCategory,
      extraction: e,
    }));

  const saleDeedRegs = regNumbers.filter(
    (r) => r.category === "SALE_DEED" || r.category === "TITLE_DEED"
  );
  if (
    saleDeedRegs.length > 1 &&
    new Set(saleDeedRegs.map((r) => r.norm)).size > 1 &&
    transferredAwayOwners.size === 0
  ) {
    addFinding({
      dedupKey: "REGISTRATION_DETAILS_MISMATCH:registrationNumber",
      findingType: "REGISTRATION_DETAILS_MISMATCH",
      category: "Registration",
      title: "Different registration numbers across title documents",
      description: `Multiple registration numbers were detected without a clear sequential transfer chain: ${saleDeedRegs
        .map((r) => r.raw)
        .join(" vs ")}.`,
      severity: "HIGH",
      affectedDocumentIds: saleDeedRegs.map(
        (r) => r.extraction.documentId?._id || r.extraction.documentId
      ),
      fieldName: "registrationNumber",
      expectedValue: saleDeedRegs[0].raw,
      detectedValue: saleDeedRegs.slice(1).map((r) => r.raw).join(" | "),
      evidence: saleDeedRegs.map((r) =>
        findPageEvidence(r.extraction, "registrationNumber", r.raw)
      ),
      confidence: 0.85,
      recommendation:
        "Confirm whether multiple deeds represent prior chain documents or conflicting registrations.",
    });
  }

  // 6. Low extraction confidence & Encumbrance keyword scan
  for (const ext of extractions) {
    const lowConfFields = Object.entries(ext.fieldConfidence || {})
      .filter(([, score]) => typeof score === "number" && score < 0.6)
      .map(([k]) => k);

    if (lowConfFields.length > 0) {
      const docId = ext.documentId?._id || ext.documentId;
      addFinding({
        dedupKey: `LOW_EXTRACTION_CONFIDENCE:${docId}`,
        findingType: "LOW_EXTRACTION_CONFIDENCE",
        category: "Document",
        title: "Low OCR/AI extraction confidence on key fields",
        description: `Extraction confidence was below 0.60 for field(s): ${lowConfFields.join(
          ", "
        )}. Scan quality or handwriting may affect automated reading.`,
        severity: "LOW",
        affectedDocumentIds: [docId],
        fieldName: lowConfFields[0],
        expectedValue: "Confidence >= 0.60",
        detectedValue: lowConfFields.join(", "),
        evidence: lowConfFields
          .slice(0, 3)
          .map((f) => findPageEvidence(ext, f)),
        confidence: 0.75,
        recommendation:
          "Upload a higher-resolution scan or manually review the highlighted fields against the original document.",
      });
    }

    const encumbranceHits = detectEncumbranceIndicators(ext);
    if (encumbranceHits.length > 0) {
      const docId = ext.documentId?._id || ext.documentId;
      const firstHit = encumbranceHits[0];
      addFinding({
        dedupKey: `POSSIBLE_ENCUMBRANCE_INDICATOR:${docId}`,
        findingType: "POSSIBLE_ENCUMBRANCE_INDICATOR",
        category: "Encumbrance",
        title: "Potential encumbrance, mortgage, or litigation keyword detected",
        description: `Text indicative of a potential charge or dispute ('${firstHit.term}') was detected in the document and requires human legal review.`,
        severity: "CRITICAL",
        affectedDocumentIds: [docId],
        fieldName: "encumbranceDetails",
        expectedValue: "No active encumbrance indicators",
        detectedValue: firstHit.term,
        evidence: encumbranceHits.slice(0, 3).map((hit) => ({
          documentId: docId,
          pageNumber: hit.pageNumber,
          fieldName: "encumbranceDetails",
          extractedValue: hit.term,
          textSnippet: hit.snippet,
          confidence: 0.75,
        })),
        confidence: 0.75,
        recommendation:
          "Verify whether any mortgage, bank charge, or court stay mentioned has been officially released via a fresh Encumbrance Certificate and NOC.",
      });
    }
  }

  const comparisonSummary =
    findings.length === 0
      ? `Compared ${extractions.length} document extraction(s) for '${property.propertyName}'. No cross-document mismatches or missing-information flags were detected by automated checks.`
      : `Compared ${extractions.length} document extraction(s) for '${property.propertyName}' and identified ${findings.length} potential indicator(s) requiring verification.`;

  return {
    findings,
    comparisonSummary,
  };
};

/**
 * Generate a plain-language AI explanation from deterministic findings using Groq.
 * Never allows AI to assign or alter the numeric risk score.
 */
export const generateAnalysisAiSummary = async ({
  property,
  documentsCount,
  findings,
  riskScore,
  riskLevel,
  comparisonSummary,
}) => {
  if (!process.env.GROQ_API_KEY) {
    return comparisonSummary;
  }

  const systemPrompt = `You are PropertyGuard AI's due diligence summary assistant.
Write a concise, neutral, plain-language explanation (3–5 sentences) of the automated findings for a user.
CRITICAL RULES:
- Do NOT certify legal title, prove fraud, or guarantee safety.
- Refer to findings as "potential risk indicators requiring verification".
- Do NOT change or invent any risk score; reference only the provided score (${riskScore}/100, ${riskLevel}).
- Return valid JSON: { "aiSummary": "string" }`;

  const userPrompt = `Property: ${property.propertyName} (${property.propertyType}, ${property.district}, ${property.state})
Documents Analysed: ${documentsCount}
Prototype Risk Score: ${riskScore}/100 (${riskLevel})
Comparison Summary: ${comparisonSummary}
Detected Findings (${findings.length}):
${findings
  .slice(0, 10)
  .map((f, i) => `${i + 1}. [${f.severity}] ${f.title}: ${(f.description || "").slice(0, 200)}`)
  .join("\n")}`;

  try {
    const { data } = await generateStructuredJson({
      systemPrompt,
      userPrompt,
      temperature: 0.2,
      maxTokens: 450,
    });
    if (typeof data?.aiSummary === "string" && data.aiSummary.trim()) {
      return data.aiSummary.trim();
    }
  } catch {
    // Graceful fallback to deterministic summary if Groq request fails
  }

  return `${comparisonSummary} Prototype risk indicator score is ${riskScore}/100 (${riskLevel}). All findings are preliminary decision-support indicators and should be verified against original government and registry records.`;
};
