
const express = require("express");
const path = require("path");
const { generateReply } = require("./ai/engine");

const app = express();
const PORT = 3000;

// Membaca data JSON
app.use(express.json());

// Mengakses file frontend
app.use(express.static(path.join(__dirname, "public")));

// Tes koneksi backend
app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    message: "Backend berhasil berjalan!"
  });
});

// Menerima pesan dari frontend
app.post("/api/chat", async (req, res) => {
  const message = req.body.message;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Pesan tidak boleh kosong!"
    });
  }

  const cleanMessage = message.trim();

  // Memanggil AI dari engine.js
  const aiReply = await generateReply(cleanMessage);

  res.json({
    reply: aiReply
  });
});



// Menjalankan server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});

