import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow requests without an Origin header (for health checks / command-line tools).
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS."));
  }
}));
app.use(express.json({ limit: "100kb" }));

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

app.get("/", (_req, res) => {
  res.json({ message: "My AI Chatbot API is running." });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!openai) {
      return res.status(500).json({
        error: "The server is missing OPENAI_API_KEY. Add it to backend/.env and restart the server."
      });
    }

    const { messages } = req.body ?? {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please provide at least one message." });
    }

    // Keep only a limited recent conversation and accept only plain user/assistant text.
    const recentMessages = messages.slice(-20);
    const input = [];

    for (const item of recentMessages) {
      if (
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        item.content.trim().length === 0 ||
        item.content.length > 4000
      ) {
        return res.status(400).json({ error: "A message is invalid or too long." });
      }

      input.push({
        role: item.role,
        content: [{ type: "input_text", text: item.content.trim() }]
      });
    }

    const response = await openai.responses.create({
      model: MODEL,
      instructions:
        "You are a friendly, helpful AI assistant. Give accurate, clear answers. " +
        "Explain technical topics in beginner-friendly language when appropriate.",
      input
    });

    const reply = response.output_text?.trim();

    if (!reply) {
      return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    }

    res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);

    const status = error?.status === 429 ? 429 : 500;
    res.status(status).json({
      error: status === 429
        ? "The AI API usage limit was reached. Check your API billing and usage limits."
        : "Unable to generate a response. Check the backend terminal for details."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(`Using model: ${MODEL}`);
});
