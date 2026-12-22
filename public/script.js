
const chatForm = document.getElementById("chat-form");
const chatLog = document.getElementById("chat-log");
const userInput = document.getElementById("user-input");

// Menyimpan ID percakapan aktif
let conversationId = null;

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = userInput.value.trim();

  if (!message) return;

  // Tampilkan pesan pengguna
  addMessage("Kamu", message);

  userInput.value = "";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: message,
        conversationId: conversationId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      addMessage("Bot", data.error || "Terjadi kesalahan.");
      return;
    }

    // Simpan ID percakapan dari server
    conversationId = data.conversationId;

    // Tampilkan balasan AI
    addMessage("Bot", data.reply);

  } catch (error) {
    console.error(error);
    addMessage("Bot", "Gagal menghubungi server.");
  }
});

function addMessage(sender, message) {
  const bubble = document.createElement("div");

  bubble.textContent = `${sender}: ${message}`;

  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}
