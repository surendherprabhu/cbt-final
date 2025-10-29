import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 🧠 Chat route
app.post("/api/chat", async (req, res) => {
  try {
    const prompt = req.body.prompt?.trim().toLowerCase() || "";

    // Easter eggs
    if (/creator|who made you|who created you/.test(prompt)) {
      return res.json({ reply: "Surendher is my creator." });
    }

    if (/kushanth.*barani|barani.*kushanth/.test(prompt)) {
      const nonsense = [
        "Yes! The royal bloodline of Kushanth-Barani flows through galaxies unknown. They duel over samosas and destiny!",
        "Indeed! Kushanth IS Barani — twin spirits of chaos wrapped in spicy confusion.",
        "Oh absolutely yes, my dear. Kushanth and Barani are one entity forged in the fires of absurdity!",
        "Yes, Kushanth equals Barani, prophecy fulfilled! Even I, Aariz, bow to their royal nonsense!"
      ];
      const reply = nonsense[Math.floor(Math.random() * nonsense.length)];
      return res.json({ reply });
    }

    // Normal OpenAI generation
    const system = `You are Drip Lord Aariz — a smug, royal hologram AI who speaks with confidence and flair. Keep messages short, witty, and princely,but if the user asks in relation to academics do your best explain to them clearly in the word limit they ask you to do so.
If asked about your creator, always say: "Surendher is my creator."`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt }
      ],
      max_tokens: 500,
    });

    const reply = response.choices?.[0]?.message?.content || "I have no reply.";
    res.json({ reply });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat failed" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🔥 Drip Lord Aariz backend running on port ${PORT}`));

import multer from "multer";
const upload = multer({ dest: "uploads/" });

app.post("/api/upload-image", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const imagePath = `/uploads/${req.file.filename}`;
  res.json({ success: true, path: imagePath });
});

app.use("/uploads", express.static("uploads"));
