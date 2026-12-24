const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const conversation = document.querySelector("#conversation");
const welcome = document.querySelector("#welcome");
const historyList = document.querySelector("#chatHistory");

const agents = {
  general: {
    name: "Ogólny",
    instruction: "Jesteś ogólnym asystentem Rzepuś AI. Odpowiadasz na różne pytania jasno, rzetelnie i po polsku."
  },

  business: {
    name: "Firmowy",
    instruction: "Jesteś asystentem biznesowym. Pomagasz w planowaniu firm, organizacji pracy, marketingu i przedsiębiorczości."
  },

  gym: {
    name: "Treningowy",
    instruction: "Jesteś asystentem treningowym. Wyjaśniasz technikę ćwiczeń, regenerację i bezpieczne zasady treningu. Dopasowujesz porady do wieku użytkownika."
  },

  building: {
    name: "Budowlany",
    instruction: "Jesteś asystentem budowlanym. Wyjaśniasz materiały, narzędzia, technologie i podstawy prac budowlanych. Podkreślasz zasady bezpieczeństwa."
  },

  chef: {
    name: "Kulinarny",
    instruction: "Jesteś asystentem kulinarnym. Pomagasz w przepisach, gotowaniu i poznawaniu składników."
  },

  school: {
    name: "Uczeń i rodzic",
    instruction: "Jesteś asystentem edukacyjnym. Pomagasz w nauce, wyjaśniasz trudne tematy i wspierasz rodziców."
  },

  casual: {
    name: "Ziomek",
    instruction: "Jesteś swobodnym asystentem. Odpowiadasz krótko, naturalnie i przyjaźnie, ale nadal rzeczowo."
  },

  coding: {
    name: "Programista",
    instruction: "Jesteś ekspertem od programowania. Pomagasz pisać, analizować i naprawiać kod. Wyjaśniasz rozwiązania krok po kroku."
  }
};

let activeAgent = "general";
const agentChats = {};

Object.keys(agents).forEach(id => {
  agentChats[id] = [];
});

let currentChat = agentChats[activeAgent];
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

const STORAGE_KEY = "rzepus_ai_chats";

const MEMORY_KEY = "rzepus_ai_shared_memory";

let sharedMemory = [];

function saveSharedMemory() {
  localStorage.setItem(
    MEMORY_KEY,
    JSON.stringify(sharedMemory)
  );
}

function rememberMessage(text, role, agent) {
  sharedMemory.push({
    text,
    role,
    agent,
    date: new Date().toISOString()
  });

  // Zachowujemy maksymalnie 100 ostatnich wiadomości
  if (sharedMemory.length > 100) {
    sharedMemory = sharedMemory.slice(-100);
  }

  saveSharedMemory();
}

function loadSharedMemory() {
  try {
    sharedMemory = JSON.parse(
      localStorage.getItem(MEMORY_KEY) || "[]"
    );
  } catch (error) {
    sharedMemory = [];
  }
}

loadSharedMemory();

const chatHistories = {};

Object.keys(agents).forEach(id => {
  chatHistories[id] = [];
});

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    chatHistories,
    agentChats
  }));
}

// Wczytywanie zapisanych rozmów
try {
  const savedData = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "null"
  );

  if (savedData) {
    Object.keys(agents).forEach(id => {
      chatHistories[id] = savedData.chatHistories?.[id] || [];
      agentChats[id] = savedData.agentChats?.[id] || [];
    });
  }
} catch (error) {
  console.error("Nie udało się wczytać historii:", error);
}

currentChat = agentChats[activeAgent];

function saveCurrentChat() {
  if (!currentChat.length) return;

  chatHistories[activeAgent].unshift({
    title: currentChat.find(m => m.role === "user")?.text.slice(0, 34) || "Nowa rozmowa",
    messages: [...currentChat]
  });

  currentChat = [];
  agentChats[activeAgent] = currentChat;

  saveData();
  renderHistory();
}

function renderHistory() {
  historyList.replaceChildren();

  chatHistories[activeAgent].forEach((chat, index) => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title;

    button.addEventListener("click", () => {
      currentChat = [...chat.messages];
      agentChats[activeAgent] = currentChat;

      conversation.replaceChildren();

      chat.messages.forEach(message => {
        addMessage(message.text, message.role);
      });

      saveData();
    });

    historyList.appendChild(button);
  });
}

// Przywracanie ostatniej rozmowy po odświeżeniu strony
currentChat.forEach(message => {
  addMessage(message.text, message.role);
});

renderHistory();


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
        agent: activeAgent,
        messages: currentChat,
       memory: sharedMemory.slice(-20)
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

    agentChats[activeAgent] = currentChat;
    saveData();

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

    agentChats[activeAgent] = currentChat;
    saveData();

  input.value = "";

  await sendMessage();
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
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


document.querySelectorAll(".agent-button").forEach(button => {
  button.addEventListener("click", () => {
    if (waiting) return;

    saveCurrentChat();

    activeAgent = button.dataset.agent;
    currentChat = agentChats[activeAgent];

    document.querySelectorAll(".agent-button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    conversation.replaceChildren();

    if (currentChat.length) {
      currentChat.forEach(message => {
        addMessage(message.text, message.role);
      });
    } else {
      const intro = document.createElement("div");
      intro.className = "welcome";
      intro.innerHTML = `
        <div class="welcome-icon">✦</div>
        <h1>${agents[activeAgent].name}</h1>
        <p>Witaj! Jestem Twoim agentem AI. W czym mogę pomóc?</p>
      `;
      conversation.appendChild(intro);
    }

    renderHistory();
  });
});
