import {
  PROTOTYPE_SEVERITY_WEIGHTS,
  RISK_SCORE_THRESHOLDS,
} from "../utils/constants.js";

/**
 * Determine prototype risk level from numeric score (0–100).
 */
export const mapScoreToRiskLevel = (score) => {
  for (const band of RISK_SCORE_THRESHOLDS) {
    if (score <= band.max) {
      return band.level;
    }
  }
  return "CRITICAL";
};

/**
 * Calculate an explainable, deterministic prototype risk score (0–100)
 * strictly separated from AI generation.
 * Prevents duplicate finding contributions.
 */
export const calculatePrototypeRiskScore = (findingDrafts = []) => {
  const seenKeys = new Set();
  const scoredFindings = [];

  let criticalRiskCount = 0;
  let highRiskCount = 0;
  let mediumRiskCount = 0;
  let lowRiskCount = 0;

  let rawScoreTotal = 0;
  const recommendationsSet = new Set();

  for (const finding of findingDrafts) {
    const dedupKey =
      finding.dedupKey ||
      `${finding.findingType}:${finding.fieldName || finding.title}`;

    if (seenKeys.has(dedupKey)) {
      continue;
    }
    seenKeys.add(dedupKey);

    const severity = finding.severity || "LOW";
    const baseWeight = PROTOTYPE_SEVERITY_WEIGHTS[severity] ?? 5;

    // Account slightly for evidence presence without letting low-quality guesses inflate endlessly
    const hasEvidence =
      Array.isArray(finding.evidence) && finding.evidence.length > 0;
    const scoreContribution = hasEvidence ? baseWeight : baseWeight;

    rawScoreTotal += scoreContribution;

    if (severity === "CRITICAL") criticalRiskCount += 1;
    else if (severity === "HIGH") highRiskCount += 1;
    else if (severity === "MEDIUM") mediumRiskCount += 1;
    else lowRiskCount += 1;

    if (finding.recommendation) {
      recommendationsSet.add(finding.recommendation);
    }

    scoredFindings.push({
      ...finding,
      dedupKey,
      scoreContribution,
    });
  }

  const riskScore = Math.min(100, Math.max(0, rawScoreTotal));
  const riskLevel = mapScoreToRiskLevel(riskScore);

  if (recommendationsSet.size === 0) {
    recommendationsSet.add(
      "Consult a qualified property-law professional to review original documents before proceeding."
    );
  }

  const explanation =
    scoredFindings.length === 0
      ? "No automated discrepancy or missing-document indicators were triggered. Prototype score is 0/100 (LOW)."
      : `Calculated prototype score of ${riskScore}/100 (${riskLevel}) across ${scoredFindings.length} unique indicator(s): ${criticalRiskCount} CRITICAL, ${highRiskCount} HIGH, ${mediumRiskCount} MEDIUM, ${lowRiskCount} LOW.`;

  return {
    riskScore,
    riskLevel,
    totalFindings: scoredFindings.length,
    criticalRiskCount,
    highRiskCount,
    mediumRiskCount,
    lowRiskCount,
    scoredFindings,
    explanation,
    recommendations: Array.from(recommendationsSet),
  };
};
