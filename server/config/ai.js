import Groq from "groq-sdk";

let groqClient = null;

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const FALLBACK_GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

export const getGroqModel = () => {
  return process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL;
};

export const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured in environment variables");
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }

  return groqClient;
};

/**
 * Strip optional markdown code fences or thinking tags and parse JSON safely.
 */
export const parseJsonSafely = (rawContent) => {
  if (!rawContent || typeof rawContent !== "string") {
    throw new Error("Empty response received from Groq AI");
  }

  const withoutThink = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenceMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : withoutThink;

  try {
    return JSON.parse(candidate);
  } catch {
    const startIdx = candidate.indexOf("{");
    const endIdx = candidate.lastIndexOf("}");
    if (startIdx !== -1 && endIdx > startIdx) {
      return JSON.parse(candidate.slice(startIdx, endIdx + 1));
    }
    throw new Error("Groq AI returned malformed JSON output");
  }
};

const callGroqWithOptionalJsonFormat = async ({
  client,
  model,
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens,
}) => {
  try {
    return await client.chat.completions.create({
      model,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
  } catch (err) {
    const msg = String(err?.message || "");
    if (err?.status === 400 && /response_format|json_object/i.test(msg)) {
      return client.chat.completions.create({
        model,
        temperature,
        max_tokens: maxTokens,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
    }
    throw err;
  }
};

/**
 * Request structured JSON output from Groq chat completions.
 * Falls back cleanly across models on 404 (model_not_found), 413 (payload/TPM limit), or 429 (rate limit).
 */
export const generateStructuredJson = async ({
  systemPrompt,
  userPrompt,
  temperature = 0.1,
  maxTokens = 1200,
}) => {
  const client = getGroqClient();
  const primaryModel = getGroqModel();
  const candidateModels = [
    primaryModel,
    ...FALLBACK_GROQ_MODELS.filter((m) => m !== primaryModel),
  ];

  let lastError = null;

  for (const model of candidateModels) {
    try {
      const completion = await callGroqWithOptionalJsonFormat({
        client,
        model,
        systemPrompt,
        userPrompt,
        temperature,
        maxTokens,
      });

      const content = completion?.choices?.[0]?.message?.content;
      const parsed = parseJsonSafely(content);

      return {
        data: parsed,
        model,
        usage: completion?.usage || null,
      };
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || "");
      const canFallback =
        err?.status === 404 ||
        err?.status === 413 ||
        err?.status === 429 ||
        /model_not_found|rate_limit_exceeded|too large|tokens per minute/i.test(msg);

      if (canFallback) {
        console.warn(`Groq model '${model}' failed (${err?.status || "error"}); trying fallback.`);
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error("No available Groq model succeeded");
};
