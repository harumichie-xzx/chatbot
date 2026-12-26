
const chatForm = document.getElementById("chat-form");
const chatLog = document.getElementById("chat-log");
const userInput = document.getElementById("user-input");

let conversationId = null;
let isSending = false;

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = userInput.value.trim();

  if (!message || isSending) return;

  const welcome = document.getElementById("welcome");
  if (welcome) welcome.remove();

  addMessage("user", message);

  userInput.value = "";
  isSending = true;

  const typing = showTyping();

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

    typing.remove();

    if (!response.ok) {
      addMessage("bot", data.error || "Terjadi kesalahan.");
      return;
    }

    if (data.conversationId) {
      conversationId = data.conversationId;
    }

    addMessage("bot", data.reply);

  } catch (error) {
    console.error(error);

    typing.remove();

    addMessage("bot", "Gagal menghubungi server.");

  } finally {
    isSending = false;
    userInput.focus();
  }
});

function addMessage(sender, message) {
  const row = document.createElement("div");

  row.className = `message-row ${sender}`;

  const label = document.createElement("span");

  label.className = "message-sender";
  label.textContent = sender === "user" ? "Kamu" : "Mira";

  const bubble = document.createElement("div");

  bubble.className = "message";
  bubble.textContent = String(message ?? "");

  row.appendChild(label);
  row.appendChild(bubble);

  chatLog.appendChild(row);

  chatLog.scrollTop = chatLog.scrollHeight;
}

function showTyping() {
  const row = document.createElement("div");

  row.className = "typing-row";

  const bubble = document.createElement("div");

  bubble.className = "typing-bubble";

  for (let i = 0; i < 3; i++) {
    bubble.appendChild(document.createElement("span"));
  }

  row.appendChild(bubble);

  chatLog.appendChild(row);

  chatLog.scrollTop = chatLog.scrollHeight;

  return row;
}

// MENU DROPDOWN MIRA
const menuButton = document.getElementById("menu-button");
const menuDropdown = document.getElementById("menu-dropdown");

if (menuButton && menuDropdown) {
  menuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    menuDropdown.classList.toggle("active");
  });

  document.addEventListener("click", (event) => {
    if (!menuDropdown.contains(event.target) &&
        !menuButton.contains(event.target)) {
      menuDropdown.classList.remove("active");
    }
  });

  menuDropdown.addEventListener("click", (event) => {
    const button = event.target.closest("[data-menu]");
    if (!button) return;

    const action = button.dataset.menu;

    menuDropdown.classList.remove("active");

    switch (action) {
      case "history":
        alert("Riwayat Chat belum tersedia.");
        break;

      case "new-chat":
        alert("Fitur Chat Baru belum tersedia.");
        break;

      case "settings":
        alert("Pengaturan belum tersedia.");
        break;

      case "about":
        alert("Mira AI — Asisten AI pribadi kamu.");
        break;
    }
  });
}