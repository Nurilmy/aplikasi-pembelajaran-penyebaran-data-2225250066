
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const MODEL_NAME = "gemini-3.8-flash";

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

// JAWABAN CADANGAN
function fallbackTutor(message) {
  const text = message.toLowerCase();

  if (text.includes("jangkauan interkuartil") || text.includes("iqr")) {
    return "Jangkauan interkuartil (IQR) adalah selisih antara kuartil ketiga (Q3) dan kuartil pertama (Q1). Rumusnya: IQR = Q3 - Q1. Contoh: jika Q1 = 4 dan Q3 = 12, maka IQR = 12 - 4 = 8.";
  }

  if (text.includes("jangkauan")) {
    return "Jangkauan adalah selisih antara nilai terbesar dan nilai terkecil dalam suatu kumpulan data. Rumus: R = X maksimum - X minimum. Contoh: data 4, 6, 7, 8, 10. Nilai terbesar adalah 10 dan terkecil 4. Jadi jangkauannya adalah 10 - 4 = 6.";
  }

  if (text.includes("median")) {
    return "Median adalah nilai tengah dari data yang telah diurutkan. Contoh: 3, 5, 7, 9, 11. Nilai tengahnya adalah 7, sehingga mediannya 7. Jika jumlah data genap, median diperoleh dari rata-rata dua nilai tengah.";
  }

  if (text.includes("kuartil")) {
    return "Kuartil adalah nilai yang membagi data yang telah diurutkan menjadi empat bagian. Terdapat tiga kuartil, yaitu Q1 (kuartil bawah), Q2 (median), dan Q3 (kuartil atas).";
  }

  if (text.includes("penyebaran data")) {
    return "Penyebaran data adalah ukuran yang menunjukkan seberapa jauh atau dekat nilai-nilai data tersebar. Contoh ukuran penyebaran data adalah jangkauan dan jangkauan interkuartil.";
  }

  if (
    text.includes("halo") ||
    text.includes("hai") ||
    text.includes("hi")
  ) {
    return "Halo! Selamat datang di Ruang Data. Saya siap menemanimu belajar materi penyebaran data. Mau belajar tentang jangkauan, median, atau kuartil?";
  }

  return "Pertanyaan yang menarik! Saya AI Tutor Ruang Data. Kita sedang mempelajari penyebaran data kelas VIII, seperti jangkauan, median, kuartil, dan jangkauan interkuartil. Coba tanyakan salah satu materi tersebut, ya!";
}

// ENDPOINT CHAT
app.post("/api/chat", async (req, res) => {
  const message = req.body.message || "";

  console.log("Pesan siswa:", message);

  if (!message.trim()) {
    return res.status(400).json({
      error: "Pesan tidak boleh kosong."
    });
  }

  // Jawaban materi yang tersedia diberikan langsung
  // agar siswa tidak perlu menunggu Gemini.
  const keywords = [
    "jangkauan",
    "median",
    "kuartil",
    "penyebaran data",
    "halo",
    "hai",
    "hi"
  ];

  const lowerMessage = message.toLowerCase();

  if (keywords.some((word) => lowerMessage.includes(word))) {
    const reply = fallbackTutor(message);

    console.log("Mode: JAWABAN CADANGAN");

    return res.json({
      reply,
      source: "fallback"
    });
  }

  // Untuk pertanyaan lain, coba Gemini.
  try {
    if (!ai) {
      throw new Error("GEMINI_API_KEY belum tersedia.");
    }

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Kamu adalah AI Tutor Ruang Data untuk siswa kelas VIII SMP.
Bantu siswa belajar penyebaran data dengan bahasa sederhana.
Gunakan penjelasan bertahap, contoh, dan pertanyaan pemantik.
Jangan langsung memberikan jawaban jika siswa perlu dibimbing.

Pertanyaan siswa: ${message}`
    });

    const reply = result.text;

    if (!reply) {
      throw new Error("Gemini tidak memberikan jawaban.");
    }

    console.log("Mode: GEMINI");

    return res.json({
      reply,
      source: "gemini"
    });

  } catch (error) {
    console.log("Gemini gagal:", error.message);

    const reply = fallbackTutor(message);

    console.log("Mode: JAWABAN CADANGAN AKTIF");

    return res.json({
      reply,
      source: "fallback"
    });
  }
});

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("AI TUTOR RUANG DATA AKTIF");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Model: ${MODEL_NAME}`);
  console.log("Mode cadangan: AKTIF");
  console.log("----------------------------------");
});
