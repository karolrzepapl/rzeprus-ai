const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const conversation = document.querySelector("#conversation");
const welcome = document.querySelector("#welcome");
const historyList = document.querySelector("#chatHistory");

const chats = [];
let currentChat = [];
let waiting = false;

function addMessage(text, role) {
  welcome?.remove();

  const row = document.createElement("div");
  row.className = `message ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "✦";
    row.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;

  row.appendChild(bubble);
  conversation.appendChild(row);
  conversation.scrollTop = conversation.scrollHeight;

  return row;
}

function saveCurrentChat() {
  if (!currentChat.length) return;

  chats.unshift({
    title: currentChat[0].text.slice(0, 34),
    messages: [...currentChat]
  });

  currentChat = [];
  renderHistory();
}

function renderHistory() {
  historyList.replaceChildren();

  chats.forEach((chat) => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title;

    button.addEventListener("click", () => {
      currentChat = [...chat.messages];
      conversation.replaceChildren();

      chat.messages.forEach(message => {
        addMessage(message.text, message.role);
      });
    });

    historyList.appendChild(button);
  });
}

async function sendMessage() {
  if (waiting) return;

  waiting = true;
  input.disabled = true;

  const loading = addMessage("Rzepuś myśli...", "assistant");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: currentChat
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Błąd połączenia z AI.");
    }

    if (!data.reply) {
      throw new Error("AI nie zwróciło odpowiedzi.");
    }

    loading.remove();

    addMessage(data.reply, "assistant");

    currentChat.push({
      text: data.reply,
      role: "assistant"
    });

  } catch (error) {
    loading.remove();

    addMessage(
      "Nie udało mi się połączyć z silnikiem AI. Szczegóły: " + error.message,
      "assistant"
    );
  } finally {
    waiting = false;
    input.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const message = input.value.trim();

  if (!message || waiting) return;

  addMessage(message, "user");

  currentChat.push({
    text: message,
    role: "user"
  });

  input.value = "";

  await sendMessage();
});

document.querySelector("#newChat").addEventListener("click", () => {
  saveCurrentChat();
  conversation.replaceChildren();

  const intro = document.createElement("div");
  intro.className = "welcome";
  intro.innerHTML = '<div class="welcome-icon">✦</div><h1>Nowa rozmowa</h1><p>O czym dzisiaj porozmawiamy?</p>';

  conversation.appendChild(intro);
});

document.querySelector("#clearChat").addEventListener("click", () => {
  conversation.replaceChildren();
  currentChat = [];

  const intro = document.createElement("div");
  intro.className = "welcome";
  intro.innerHTML = '<div class="welcome-icon">✦</div><h1>W czym mogę Ci pomóc?</h1><p>Jestem Rzepuś – Twój osobisty asystent.</p>';

  conversation.appendChild(intro);
});

document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.textContent;
    input.focus();
  });
});