
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const MODEL_NAME = "gemini-3.8-flash";

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

function fallbackTutor(message) {
  const text = message.toLowerCase();

  if (text.includes("jangkauan interkuartil") || text.includes("iqr")) {
    return "Jangkauan interkuartil adalah selisih kuartil ketiga dan kuartil pertama. Rumusnya IQR = Q3 - Q1. Jika Q1 = 4 dan Q3 = 12, maka IQR = 8.";
  }

  if (text.includes("jangkauan")) {
    return "Jangkauan adalah selisih nilai terbesar dan terkecil. Rumus R = X maksimum - X minimum. Contoh: data 4, 6, 7, 8, 10. Jangkauannya adalah 10 - 4 = 6.";
  }

  if (text.includes("median")) {
    return "Median adalah nilai tengah dari data yang sudah diurutkan. Contoh: 3, 5, 7, 9, 11. Mediannya adalah 7.";
  }

  if (text.includes("kuartil")) {
    return "Kuartil membagi data yang sudah diurutkan menjadi empat bagian. Terdapat Q1 (kuartil bawah), Q2 (median), dan Q3 (kuartil atas).";
  }

  if (text.includes("penyebaran data")) {
    return "Penyebaran data menunjukkan seberapa jauh nilai-nilai dalam kumpulan data tersebar. Contoh ukurannya adalah jangkauan dan jangkauan interkuartil.";
  }

  if (["hai", "halo", "hi"].some((word) => text.includes(word))) {
    return "Halo! Selamat datang di Ruang Data. Mau belajar tentang jangkauan, median, atau kuartil?";
  }

  return "Saya AI Tutor Ruang Data. Saya siap membantu kamu belajar penyebaran data kelas VIII. Silakan tanyakan tentang jangkauan, median, kuartil, atau jangkauan interkuartil.";
}

app.get("/", (req, res) => {
  res.send("AI Tutor Ruang Data aktif!");
});

app.post("/api/chat", async (req, res) => {
  const message = req.body.message || "";

  if (!message.trim()) {
    return res.status(400).json({ error: "Pesan tidak boleh kosong." });
  }

  console.log("Pesan siswa:", message);

  const keywords = [
    "jangkauan",
    "median",
    "kuartil",
    "penyebaran data",
    "halo",
    "hai",
    "hi"
  ];

  if (keywords.some((word) => message.toLowerCase().includes(word))) {
    console.log("Mode: JAWABAN CADANGAN");

    return res.json({
      reply: fallbackTutor(message),
      source: "fallback"
    });
  }

  try {
    if (!ai) throw new Error("API Key belum tersedia.");

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Kamu adalah AI Tutor Ruang Data untuk siswa kelas VIII SMP.
Jelaskan penyebaran data dengan bahasa sederhana, bertahap, dan berikan contoh.
Pertanyaan siswa: ${message}`
    });

    if (!result.text) throw new Error("Jawaban Gemini kosong.");

    return res.json({
      reply: result.text,
      source: "gemini"
    });
  } catch (error) {
    console.log("Gemini gagal:", error.message);

    return res.json({
      reply: fallbackTutor(message),
      source: "fallback"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("----------------------------------");
  console.log("AI TUTOR RUANG DATA AKTIF");
  console.log(`Server: port ${PORT}`);
  console.log("Mode cadangan: AKTIF");
  console.log("----------------------------------");
});
