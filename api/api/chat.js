
import { GoogleGenAI } from "@google/genai";

function fallbackTutor(message) {
  const text = message.toLowerCase();

  if (text.includes("jangkauan interkuartil") || text.includes("iqr")) {
    return "Jangkauan interkuartil adalah selisih kuartil ketiga dan kuartil pertama. Rumus IQR = Q3 - Q1.";
  }

  if (text.includes("jangkauan")) {
    return "Jangkauan adalah selisih nilai terbesar dan terkecil. Rumus R = X maksimum - X minimum. Contoh: 10 - 4 = 6.";
  }

  if (text.includes("median")) {
    return "Median adalah nilai tengah dari data yang sudah diurutkan.";
  }

  if (text.includes("kuartil")) {
    return "Kuartil membagi data menjadi empat bagian, yaitu Q1, Q2, dan Q3.";
  }

  if (text.includes("penyebaran data")) {
    return "Penyebaran data menunjukkan seberapa jauh nilai-nilai dalam suatu kumpulan data tersebar.";
  }

  return "Saya AI Tutor Ruang Data. Silakan tanyakan materi penyebaran data kelas VIII.";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const message = req.body?.message;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Pesan tidak boleh kosong."
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("API Key belum tersedia.");
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey
    });

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Kamu adalah AI Tutor Ruang Data untuk siswa kelas VIII SMP.

Bantu siswa memahami materi penyebaran data dengan bahasa Indonesia yang sederhana dan mudah dipahami.

Berikan penjelasan bertahap, rumus, dan contoh penyelesaian jika diperlukan.

Pertanyaan siswa: ${message}`
    });

    if (!result.text) {
      throw new Error("Jawaban Gemini kosong.");
    }

    return res.status(200).json({
      reply: result.text,
      source: "gemini"
    });

  } catch (error) {
    console.error("Gemini Error:", error.message);

    return res.status(200).json({
      reply: fallbackTutor(message),
      source: "fallback"
    });
  }
}
