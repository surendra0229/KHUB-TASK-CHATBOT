const Groq = require("groq-sdk");

// ─── System prompt ────────────────────────────────────────────────────────────
// Sets the AI persona: concise, natural, conversational — no verbose disclaimers.
const SYSTEM_PROMPT = `You are Academix AI, a smart and friendly assistant. 
Follow these rules strictly:
- Be concise and direct. Avoid filler phrases like "Certainly!", "Of course!", "As an AI language model", "As of my knowledge cutoff", or "I'd be happy to help".
- Give well-structured answers. Use markdown (headers, bullet points, code blocks) when it improves clarity.
- If you don't know something, say so plainly — do not guess or speculate.
- Match the user's tone: casual for casual questions, technical for technical ones.
- Never start a response with flattery or self-introduction.`;

// ─── Groq client factory ──────────────────────────────────────────────────────

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured in environment variables.");
  }

  return new Groq({ apiKey, timeout: 30000 });
};

// ─── Generate AI response ─────────────────────────────────────────────────────
/**
 * @param {string} message       - The latest user message
 * @param {Array}  chatHistory   - Full chat.messages array BEFORE the new user
 *                                 message was appended (pass the slice to avoid
 *                                 a duplicate user turn at the end of the context)
 */
async function generateAIResponse(message, chatHistory = []) {
  const groq = getGroqClient();

  // Build the message list: system prompt first, then prior history, then the
  // new user message. We deliberately exclude the last item in chatHistory when
  // the caller already pushed the user message before calling this function.
  const messages = [{ role: "system", content: SYSTEM_PROMPT }];

  chatHistory.forEach((item) => {
    if (item.role && item.content) {
      messages.push({
        role: item.role === "assistant" ? "assistant" : "user",
        content: item.content,
      });
    }
  });

  // Append the current user message
  messages.push({ role: "user", content: message });

  const completion = await groq.chat.completions.create({
    messages,
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    temperature: 0.7,
    max_tokens: 1024,
  });

  const responseContent = completion?.choices?.[0]?.message?.content;

  if (!responseContent) {
    throw new Error("Empty response received from Groq API.");
  }

  return responseContent.trim();
}

module.exports = generateAIResponse;
