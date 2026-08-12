/*
 * OESIX Gateway — Chat UI
 * ---------------------------------------------------------
 * Frontend only.
 *
 * API integration point:
 *   apiClient.sendMessage(message, conversationId)
 *
 * IMPORTANT:
 * Never place a Gemini/API provider secret in this file.
 * The browser should communicate only with YOUR backend.
 */

const CONFIG = Object.freeze({
  api: Object.freeze({
    enabled: false,
    endpoint: "/v1/chat"
  }),
  demo: Object.freeze({
    replyDelayMs: 650
  })
});

const state = {
  conversationId: createConversationId(),
  sending: false
};

const elements = {
  chatArea: document.getElementById("chatArea"),
  welcome: document.getElementById("welcome"),
  messages: document.getElementById("messages"),
  form: document.getElementById("chatForm"),
  input: document.getElementById("messageInput"),
  sendButton: document.getElementById("sendButton"),
  newChatButton: document.getElementById("newChatButton")
};

const apiClient = {
  async sendMessage(message, conversationId) {
    if (!CONFIG.api.enabled) {
      return {
        success: true,
        request_id: `demo_${Date.now()}`,
        response: createDemoResponse(message)
      };
    }

    const response = await fetch(CONFIG.api.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        task: "chat",
        message,
        conversation_id: conversationId
      })
    });

    let data = null;

    try {
      data = await response.json();
    } catch {
      throw new Error("A API retornou uma resposta inválida.");
    }

    if (!response.ok || data?.success === false) {
      throw new Error(
        data?.error?.message ||
        data?.message ||
        "Não foi possível obter uma resposta da API."
      );
    }

    return data;
  }
};

function createConversationId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function createDemoResponse(message) {
  const normalized = message.trim().toLowerCase();

  if (normalized === "oi" || normalized === "olá" || normalized === "ola") {
    return "Olá! A interface está funcionando. Nesta etapa, a resposta é simulada localmente. Depois conectaremos esta mesma interface à API.";
  }

  return [
    "Recebi sua mensagem.",
    "",
    "Esta é uma resposta de demonstração. A arquitetura da interface já está preparada para enviar a mensagem ao endpoint da API e receber a resposta da Gemini quando a integração for ativada.",
    "",
    `Mensagem recebida: "${message}"`
  ].join("\n");
}

function formatTime(date = new Date()) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function addMessage(role, text) {
  elements.welcome.classList.add("hidden");

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const content = document.createElement("div");

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;

  const meta = document.createElement("div");
  meta.className = "message-meta";
  meta.textContent = formatTime();

  content.appendChild(bubble);
  content.appendChild(meta);
  row.appendChild(content);
  elements.messages.appendChild(row);

  scrollToBottom();
  return row;
}

function addTypingIndicator() {
  elements.welcome.classList.add("hidden");

  const row = document.createElement("div");
  row.className = "message-row platform";
  row.dataset.typing = "true";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.setAttribute("aria-label", "Processando");

  for (let i = 0; i < 3; i += 1) {
    typing.appendChild(document.createElement("span"));
  }

  bubble.appendChild(typing);
  row.appendChild(bubble);
  elements.messages.appendChild(row);

  scrollToBottom();
  return row;
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    elements.chatArea.scrollTo({
      top: elements.chatArea.scrollHeight,
      behavior: "smooth"
    });
  });
}

function autoResizeInput() {
  elements.input.style.height = "auto";
  elements.input.style.height = `${Math.min(elements.input.scrollHeight, 180)}px`;
}

function setSending(value) {
  state.sending = value;
  elements.sendButton.disabled = value;
  elements.input.disabled = value;
}

async function handleSubmit(event) {
  event.preventDefault();

  if (state.sending) {
    return;
  }

  const message = elements.input.value.trim();

  if (!message) {
    elements.input.focus();
    return;
  }

  addMessage("user", message);
  elements.input.value = "";
  autoResizeInput();
  setSending(true);

  const typingRow = addTypingIndicator();

  try {
    const result = await apiClient.sendMessage(message, state.conversationId);
    typingRow.remove();

    const responseText = result?.response;

    if (!responseText) {
      throw new Error("A API não retornou o campo 'response'.");
    }

    addMessage("platform", responseText);
  } catch (error) {
    typingRow.remove();

    addMessage(
      "platform",
      `Não foi possível concluir a solicitação.\n\n${error.message}`
    );
  } finally {
    setSending(false);
    elements.input.focus();
  }
}

function startNewChat() {
  state.conversationId = createConversationId();
  elements.messages.replaceChildren();
  elements.welcome.classList.remove("hidden");
  elements.input.value = "";
  autoResizeInput();
  elements.input.focus();
}

elements.form.addEventListener("submit", handleSubmit);

elements.input.addEventListener("input", autoResizeInput);

elements.input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    elements.form.requestSubmit();
  }
});

elements.newChatButton.addEventListener("click", startNewChat);

autoResizeInput();
