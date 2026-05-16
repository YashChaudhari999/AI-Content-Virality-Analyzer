const { HfInference } = require("@huggingface/inference");
const fs = require("fs");

// Lazy-initialised Hugging Face client
let _hf = null;

function getClient() {
  if (!_hf) {
    if (!process.env.HF_TOKEN) {
      throw new Error("HF_TOKEN is not configured. Set it in your .env file.");
    }
    _hf = new HfInference(process.env.HF_TOKEN);
  }
  return _hf;
}

const MODEL = process.env.HF_MODEL || "meta-llama/Meta-Llama-3-8B-Instruct";
const AI_TIMEOUT = parseInt(process.env.AI_TIMEOUT, 10) || 60000;

// ──────────────────────────────────────────────
//  Prompt Builder
// ──────────────────────────────────────────────

function buildMessages({ caption, image, video }) {
  const systemPrompt = `You are an expert social-media strategist and content analyst.
Your job is to evaluate content for its potential to go viral.

ALWAYS respond with a SINGLE valid JSON object — no markdown, no code fences, no extra text.

Required JSON schema:
{
  "score": <number 0–100>,
  "breakdown": {
    "hook": <number 0–25>,
    "engagement": <number 0–25>,
    "visual": <number 0–25>,
    "trend": <number 0–25>
  },
  "feedback": [<string>, ...],
  "captions": [<string>, ...],
  "hashtags": [<string>, ...]
}

Rules:
- "score" is the overall virality score (0 = no chance, 100 = guaranteed viral).
- Each "breakdown" sub-score is out of 25; they should approximately sum to "score".
- "feedback" contains 3–5 actionable improvement suggestions.
- "captions" contains 3 alternative caption ideas.
- "hashtags" contains 5–10 relevant hashtags (include the # symbol).`;

  let userText = "Analyze this content for virality.\n";
  
  if (caption) {
    userText += `\nCaption: "${caption}"`;
  }
  
  // For standard text models, we describe the visual files instead of passing buffers
  if (image) {
    userText += `\n[Attached image: ${image.originalname}, type: ${image.mimetype}]`;
  }
  if (video) {
    const sizeInMB = (video.size / (1024 * 1024)).toFixed(2);
    userText += `\n[Attached video: ${video.originalname}, size: ${sizeInMB} MB, type: ${video.mimetype}]`;
  }

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userText },
  ];
}

// ──────────────────────────────────────────────
//  Response Parser
// ──────────────────────────────────────────────

function parseResponse(raw) {
  let cleaned = raw.trim();
  
  // Strip potential markdown code fences
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  // LLMs often prepend/append extra text even when asked not to.
  // Extract the JSON object boundaries explicitly.
  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  if (jsonStart !== -1 && jsonEnd !== -1) {
    cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
  }

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("AI response was not valid JSON. Raw output: " + raw.substring(0, 500));
  }

  const result = {
    score: clamp(Math.round(Number(parsed.score) || 0), 0, 100),
    breakdown: {
      hook: clamp(Math.round(Number(parsed.breakdown?.hook) || 0), 0, 25),
      engagement: clamp(Math.round(Number(parsed.breakdown?.engagement) || 0), 0, 25),
      visual: clamp(Math.round(Number(parsed.breakdown?.visual) || 0), 0, 25),
      trend: clamp(Math.round(Number(parsed.breakdown?.trend) || 0), 0, 25),
    },
    feedback: ensureStringArray(parsed.feedback),
    captions: ensureStringArray(parsed.captions),
    hashtags: ensureStringArray(parsed.hashtags),
  };

  return result;
}

// ──────────────────────────────────────────────
//  Public API
// ──────────────────────────────────────────────

async function analyzeContent({ caption, image, video }) {
  const messages = buildMessages({ caption, image, video });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT);

  try {
    const response = await getClient().chatCompletion({
      model: MODEL,
      messages,
      max_tokens: 1024,
      temperature: 0.7,
    }, { signal: controller.signal });

    const rawText = response.choices?.[0]?.message?.content;

    if (!rawText) {
      throw new Error("Empty response received from AI service.");
    }

    return parseResponse(rawText);
  } catch (err) {
    if (err.name === "AbortError" || err.code === "ABORT_ERR") {
      const error = new Error(
        `AI request timed out after ${AI_TIMEOUT / 1000}s. Please try again.`
      );
      error.statusCode = 504;
      throw error;
    }

    if (err.message && (err.message.includes("Invalid token") || err.message.includes("Authorization"))) {
      const error = new Error("Invalid Hugging Face token. Please check your configuration.");
      error.statusCode = 401;
      throw error;
    }

    if (err.message && err.message.includes("Rate limit")) {
      const error = new Error("Hugging Face rate limit exceeded. Please wait and try again.");
      error.statusCode = 429;
      throw error;
    }

    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

// ──────────────────────────────────────────────
//  Helpers
// ──────────────────────────────────────────────

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function ensureStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((v) => typeof v === "string").map((s) => s.trim()).filter(Boolean);
}

module.exports = { analyzeContent };
