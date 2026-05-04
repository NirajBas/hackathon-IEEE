const OpenAI = require("openai");
const logger = require("../utils/logger");

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Deterministic fallback classification when OpenAI is unavailable.
const mockClassify = (trigger = "") => {
  const normalized = trigger.toLowerCase();

  if (normalized.includes("accident") || normalized.includes("unconscious")) {
    return { severity: "high", emergencyType: "trauma" };
  }
  if (normalized.includes("chest") || normalized.includes("cardiac")) {
    return { severity: "high", emergencyType: "cardiac" };
  }
  if (normalized.includes("bleeding") || normalized.includes("fracture")) {
    return { severity: "medium", emergencyType: "trauma" };
  }

  return { severity: "low", emergencyType: "accident" };
};

// Classifies an emergency trigger into severity and emergency type.
const classifyEmergency = async (trigger) => {
  if (!client) {
    logger.warn("OPENAI_API_KEY missing. Using fallback emergency classifier.");
    return mockClassify(trigger);
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content:
            "Classify emergency trigger into severity (low|medium|high) and emergencyType (cardiac|trauma|accident). Return strict JSON only."
        },
        {
          role: "user",
          content: `Trigger: "${trigger}"`
        }
      ],
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(response.choices[0].message.content || "{}");
    const severity = ["low", "medium", "high"].includes(parsed.severity)
      ? parsed.severity
      : "medium";
    const emergencyType = ["cardiac", "trauma", "accident"].includes(parsed.emergencyType)
      ? parsed.emergencyType
      : "accident";

    return { severity, emergencyType };
  } catch (error) {
    logger.error("OpenAI classification failed, using fallback:", error.message);
    return mockClassify(trigger);
  }
};

module.exports = {
  classifyEmergency
};
