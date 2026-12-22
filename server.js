
require("dotenv").config();

const express = require("express");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const { generateReply } = require("./ai/engine");

const app = express();
const PORT = process.env.PORT || 3000;

// Koneksi Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Tes backend
app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    message: "Backend berhasil berjalan!"
  });
});

// Chat dan penyimpanan database
app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;
    let conversationId = req.body.conversationId;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong!"
      });
    }

    const cleanMessage = message.trim();

    // Buat percakapan baru jika belum ada ID
    if (!conversationId) {
      const { data, error } = await supabase
        .from("conversations")
        .insert({})
        .select("id")
        .single();

      if (error) throw error;

      conversationId = data.id;
    }

    // Simpan pesan pengguna
    const { error: userError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        role: "user",
        content: cleanMessage
      });

    if (userError) throw userError;

    // Minta jawaban AI
    const aiReply = await generateReply(cleanMessage);

    // Simpan jawaban AI
    const { error: aiError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        role: "assistant",
        content: aiReply
      });

    if (aiError) throw aiError;

    res.json({
      reply: aiReply,
      conversationId: conversationId
    });

  } catch (error) {
    console.error("Chat error:", error);

    res.status(500).json({
      error: "Gagal memproses percakapan."
    });
  }
});

// Jalankan server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server berjalan di port ${PORT}`);
});
