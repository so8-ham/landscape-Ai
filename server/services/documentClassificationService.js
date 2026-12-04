import { generateStructuredJson } from "../config/ai.js";
import { DOCUMENT_TYPES } from "../utils/constants.js";

/**
 * Classify a property document from its OCR text into one of DOCUMENT_TYPES.
 * Uses a compact leading excerpt to keep token usage minimal (<600 tokens).
 */
export const classifyDocumentText = async (rawText, hintDocumentType = null) => {
  if (!rawText || rawText.trim().length < 20) {
    return {
      documentCategory: DOCUMENT_TYPES.includes(hintDocumentType)
        ? hintDocumentType
        : "OTHER",
      confidence: 0.2,
      reasoning: "Insufficient text for reliable AI classification",
      model: null,
    };
  }

  // First 2,200 chars (~500 tokens) is almost always sufficient for document header/title classification
  const truncatedText = rawText.slice(0, 2200);

  const systemPrompt = `Classify Indian property document OCR text into ONE enum:
${DOCUMENT_TYPES.join(", ")}
Return JSON only: {"documentCategory":"<ENUM>","confidence":0.0,"reasoning":"<1 sentence>"}`;

  const userPrompt = `Hint: ${hintDocumentType || "NONE"}\nText:\n${truncatedText}`;

  try {
    const { data, model } = await generateStructuredJson({
      systemPrompt,
      userPrompt,
      temperature: 0.1,
      maxTokens: 180,
    });

    const category = DOCUMENT_TYPES.includes(data?.documentCategory)
      ? data.documentCategory
      : "OTHER";

    const confidence =
      typeof data?.confidence === "number"
        ? Number(Math.min(1, Math.max(0, data.confidence)).toFixed(2))
        : 0.5;

    return {
      documentCategory: category,
      confidence,
      reasoning:
        typeof data?.reasoning === "string"
          ? data.reasoning.trim()
          : "Classified by AI",
      model,
    };
  } catch (err) {
    return {
      documentCategory: DOCUMENT_TYPES.includes(hintDocumentType)
        ? hintDocumentType
        : "OTHER",
      confidence: 0.25,
      reasoning: `Fallback classification used (${err.message})`,
      model: null,
    };
  }
};
