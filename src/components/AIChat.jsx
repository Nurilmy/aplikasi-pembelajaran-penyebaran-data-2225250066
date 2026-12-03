
import { useState } from "react";
import "./AIChat.css";

function AIChat() {
  const [pesan, setPesan] = useState("");
  const [riwayat, setRiwayat] = useState([
    {
      role: "assistant",
      text: "Halo! Saya AI Tutor Ruang Data. Saya siap membantumu belajar penyebaran data. Apa yang ingin kamu pelajari?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const kirimPesan = async (e) => {
    e.preventDefault();

    if (!pesan.trim() || loading) return;

    const pertanyaan = pesan.trim();

    setRiwayat((prev) => [
      ...prev,
      { role: "user", text: pertanyaan },
    ]);

    setPesan("");
    setLoading(true);

    try {
      const response = await fetch("/api/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: pertanyaan }),
      });

      const data = await response.json();

      if (!response.ok || !data.reply) {
        throw new Error("Server tidak memberikan jawaban.");
      }

      setRiwayat((prev) => [
        ...prev,
        { role: "assistant", text: data.reply },
      ]);
    } catch (error) {
      console.error(error);

      setRiwayat((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Maaf, AI Tutor belum terhubung. Pastikan backend server berjalan.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat">
      <div className="ai-chat-header">
        <h2>AI Tutor Ruang Data</h2>
        <p>Teman belajar penyebaran data</p>
      </div>

      <div className="ai-chat-messages">
        {riwayat.map((item, index) => (
          <div
            key={index}
            className={`ai-message ${item.role}`}
          >
            <span>{item.role === "user" ? "👩‍🎓" : "🤖"}</span>
            <p>{item.text}</p>
          </div>
        ))}

        {loading && (
          <div className="ai-message assistant">
            🤖 Sedang menyiapkan jawaban...
          </div>
        )}
      </div>

      <form onSubmit={kirimPesan} className="ai-chat-form">
        <input
          type="text"
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          placeholder="Tulis pertanyaanmu..."
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          Kirim
        </button>
      </form>
    </div>
  );
}

export default AIChat;
