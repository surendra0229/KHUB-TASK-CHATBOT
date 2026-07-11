const Groq = require("groq-sdk");

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  return new Groq({
    apiKey,
    timeout: 30000,
  });
};

async function generateAIResponse(message, chatHistory = []) {
  const groq = getGroqClient();

  const messages = [];

  if (chatHistory.length > 0) {
    chatHistory.forEach((item) => {
      if (item.role && item.content) {
        messages.push({
          role: item.role === "assistant" ? "assistant" : "user",
          content: item.content,
        });
      }
    });
  }

  messages.push({ role: "user", content: message });

  const completion = await groq.chat.completions.create({
    messages,
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    temperature: 0.7,
  });

  const responseContent = completion?.choices?.[0]?.message?.content;

  if (!responseContent) {
    throw new Error("Empty response from Groq API.");
  }

  return responseContent;
}

module.exports = generateAIResponse;
