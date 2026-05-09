// utils/gemini.js
// Calls the Google Gemini API and returns 3 reply suggestions

export async function getSmartReplies(context, tone) {
  // Get API key from Chrome storage
  const result = await chrome.storage.sync.get(["geminiApiKey", "defaultTone"]);
  const apiKey = result.geminiApiKey;
  const selectedTone = tone || result.defaultTone || "professional";

  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  const prompt = `You are an expert email and message assistant.

Read the following message/email context and suggest exactly 3 smart reply options.

Rules:
- Tone: ${selectedTone}
- Each reply must be under 80 words
- Replies should be ready to send, not templates
- Return ONLY a valid JSON array of 3 strings, nothing else
- No markdown, no code blocks, no explanation

Message context:
${context}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600,
        },
      }),
    },
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Gemini API error");
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

  // Clean up response and parse JSON
  const cleaned = rawText
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  try {
    const replies = JSON.parse(cleaned);
    if (!Array.isArray(replies) || replies.length === 0) {
      throw new Error("Invalid response format");
    }
    return replies.slice(0, 3);
  } catch {
    // If JSON parse fails, split by newlines as fallback
    const lines = rawText.split("\n").filter((l) => l.trim().length > 10);
    return lines.slice(0, 3);
  }
}
