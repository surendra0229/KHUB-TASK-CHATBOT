// ─── State ────────────────────────────────────────────────────────────────────

const toast = document.getElementById("toast");
const loadingScreen = document.getElementById("loadingScreen");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const chatMessages = document.getElementById("chatMessages");
const newChatBtn = document.getElementById("newChatBtn");
const historyBox = document.getElementById("chatHistory");
const chatSearch = document.getElementById("chatSearch");
// FIX: was "menuBtn" — the actual element id in index.html is "sidebarToggleBtn"
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

// FIX: use the shared API_BASE_URL from api.js — no more hardcoded duplicate URL
const API_URL = `${API_BASE_URL}/chat`;

let currentChatId = null;
let isSending = false;

// ─── Auth ─────────────────────────────────────────────────────────────────────

function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.replace("login.html");
  }
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────

function showLoading(state) {
  if (!loadingScreen) return;
  loadingScreen.classList.toggle("hidden", !state);
}

function showToast(message, type = "success") {
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function getUserData() {
  const user = localStorage.getItem("user");
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
}

function loadUserProfile() {
  const user = getUserData();
  const usernameEl = document.getElementById("username");
  const emailEl = document.getElementById("userEmail");
  const settingsUsernameEl = document.getElementById("settingsUsername");
  const settingsEmailEl = document.getElementById("settingsEmail");

  if (usernameEl) usernameEl.textContent = user?.username || "User";
  if (emailEl) emailEl.textContent = user?.email || "";
  if (settingsUsernameEl) settingsUsernameEl.textContent = user?.username || "User";
  if (settingsEmailEl) settingsEmailEl.textContent = user?.email || "";
}

// ─── XSS-safe text escape ─────────────────────────────────────────────────────
// FIX: user messages must be escaped before insertion into innerHTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ─── Theme ────────────────────────────────────────────────────────────────────

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);

  // FIX: was querying ".theme-toggle" class — buttons use [data-theme-toggle] attribute
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    const icon = button.querySelector("i");
    if (icon) icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    const label = button.querySelector(".switch-label");
    if (label) label.textContent = isDark ? "Dark" : "Light";
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem("academix-theme") || "light";
  applyTheme(savedTheme);
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem("academix-theme", nextTheme);
  applyTheme(nextTheme);
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function toggleSidebar(force) {
  if (!sidebar || !sidebarOverlay) return;
  const shouldOpen =
    typeof force === "boolean" ? force : !sidebar.classList.contains("open");
  sidebar.classList.toggle("open", shouldOpen);
  sidebarOverlay.classList.toggle("show", shouldOpen);
}

// ─── Settings Modal ───────────────────────────────────────────────────────────

function openSettings() {
  const modal = document.getElementById("settingsModal");
  if (modal) modal.hidden = false;
}

function closeSettings() {
  const modal = document.getElementById("settingsModal");
  if (modal) modal.hidden = true;
}

// ─── Date grouping ────────────────────────────────────────────────────────────

function formatDateLabel(dateValue) {
  const target = new Date(dateValue);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);

  if (target.toDateString() === today.toDateString()) return "Today";
  if (target.toDateString() === yesterday.toDateString()) return "Yesterday";
  if (target >= weekAgo) return "Previous 7 days";
  return "Older";
}

function groupChats(chats) {
  const grouped = { Today: [], Yesterday: [], "Previous 7 days": [], Older: [] };
  chats.forEach((chat) => {
    const label = formatDateLabel(chat.updatedAt || chat.createdAt || new Date());
    if (!grouped[label]) grouped[label] = [];
    grouped[label].push(chat);
  });
  return grouped;
}

// ─── Chat History ─────────────────────────────────────────────────────────────

async function loadChatHistory() {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(API_URL, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();

    if (data.success) {
      displayPreviousChats(data.chats || []);
    }
  } catch (error) {
    console.error("loadChatHistory error:", error);
    showToast("Unable to load chat history", "error");
  } finally {
    showLoading(false);
  }
}

function displayPreviousChats(chats) {
  if (!historyBox) return;
  historyBox.innerHTML = "";

  const sorted = [...chats].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  );
  const grouped = groupChats(sorted);

  Object.entries(grouped).forEach(([label, items]) => {
    if (!items.length) return;

    const group = document.createElement("div");
    group.className = "chat-group";

    const labelEl = document.createElement("div");
    labelEl.className = "chat-group-label";
    labelEl.textContent = label;
    group.appendChild(labelEl);

    items.forEach((chat) => group.appendChild(createHistoryItem(chat)));
    historyBox.appendChild(group);
  });
}

function createHistoryItem(chat) {
  const item = document.createElement("div");
  item.className = "chat-item";
  item.dataset.id = chat.id || chat._id;

  const title = escapeHtml(chat.title || "New Chat");
  const dateText = new Date(chat.updatedAt || chat.createdAt).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });

  item.innerHTML = `
    <div class="chat-title-wrap">
      <div class="chat-title">${title}</div>
      <div class="chat-meta">${dateText}</div>
    </div>
    <div class="chat-actions">
      <button class="chat-action-btn" data-action="rename" title="Rename chat"><i class="fa-solid fa-pen"></i></button>
      <button class="chat-action-btn" data-action="delete" title="Delete chat"><i class="fa-solid fa-trash"></i></button>
    </div>
  `;

  item.addEventListener("click", async (event) => {
    if (event.target.closest(".chat-action-btn")) return;
    document.querySelectorAll(".chat-item").forEach((el) => el.classList.remove("active"));
    item.classList.add("active");
    currentChatId = chat.id || chat._id;
    await openChat(currentChatId);
    if (window.innerWidth < 900) toggleSidebar(false);
  });

  item.querySelectorAll(".chat-action-btn").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.stopPropagation();
      const action = button.dataset.action;
      const chatId = chat.id || chat._id;

      if (action === "delete") {
        if (!window.confirm("Delete this conversation?")) return;
        await deleteChat(chatId);
      } else if (action === "rename") {
        const nextTitle = window.prompt("Rename conversation:", chat.title || "New Chat");
        if (!nextTitle || !nextTitle.trim()) return;
        await renameChat(chatId, nextTitle.trim());
      }
    });
  });

  return item;
}

// ─── Delete / Rename ──────────────────────────────────────────────────────────

async function deleteChat(chatId) {
  try {
    const response = await fetch(`${API_URL}/${chatId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await response.json();

    if (data.success) {
      showToast("Conversation deleted", "success");
      if (currentChatId === chatId) {
        currentChatId = null;
        startEmptyChat();
      }
      await loadChatHistory();
    } else {
      showToast(data.message || "Unable to delete chat", "error");
    }
  } catch (error) {
    console.error("deleteChat error:", error);
    showToast("Unable to delete chat", "error");
  }
}

async function renameChat(chatId, newTitle) {
  try {
    const response = await fetch(`${API_URL}/${chatId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ title: newTitle }),
    });
    const data = await response.json();

    if (data.success) {
      showToast("Conversation renamed", "success");
      await loadChatHistory();
    } else {
      showToast(data.message || "Unable to rename chat", "error");
    }
  } catch (error) {
    console.error("renameChat error:", error);
    showToast("Unable to rename chat", "error");
  }
}

// ─── Welcome / Empty state ────────────────────────────────────────────────────

function startEmptyChat() {
  if (!chatMessages) return;
  chatMessages.innerHTML = `
    <div class="welcome-screen">
      <div class="welcome-badge"><i class="fa-solid fa-sparkles"></i></div>
      <h1>How can I help you today?</h1>
      <p>Ask anything and get thoughtful, structured answers from Academix AI.</p>
      <div class="suggestion-grid">
        <button class="suggestion-chip" type="button">Explain a concept</button>
        <button class="suggestion-chip" type="button">Write code</button>
        <button class="suggestion-chip" type="button">Summarize notes</button>
        <button class="suggestion-chip" type="button">Plan a project</button>
      </div>
    </div>
  `;
  currentChatId = null;
  document.querySelectorAll(".chat-item").forEach((item) => item.classList.remove("active"));
  addWelcomeChipHandlers();
}

function addWelcomeChipHandlers() {
  document.querySelectorAll(".suggestion-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (messageInput) {
        messageInput.value = chip.textContent;
        messageInput.focus();
      }
    });
  });
}

// ─── Message rendering ────────────────────────────────────────────────────────

function createMessageBubble(text, sender, createdAt = null) {
  const row = document.createElement("div");
  row.className = `message-row ${sender}`;
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";

  const timeText = new Date(createdAt || Date.now()).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (sender === "user") {
    // FIX: escape user text to prevent XSS — was using raw innerHTML injection
    const safeText = escapeHtml(typeof text === "string" ? text : "");
    bubble.innerHTML = `<div>${safeText}</div><div class="message-meta"><span>You</span><span>${timeText}</span></div>`;
  } else {
    const safeText = typeof text === "string" ? text : "";
    // marked.parse is safe to call on AI content (server-controlled)
    const parsedContent =
      window.marked ? marked.parse(safeText) : escapeHtml(safeText);
    bubble.innerHTML = `<div>${parsedContent}</div><div class="message-meta"><span>Academix AI</span><span>${timeText}</span><button class="copy-btn" type="button"><i class="fa-solid fa-copy"></i> Copy</button></div>`;

    const copyBtn = bubble.querySelector(".copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(safeText);
          copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
          showToast("Copied to clipboard", "success");
          setTimeout(() => {
            copyBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Copy';
          }, 1200);
        } catch {
          showToast("Copy failed", "error");
        }
      });
    }
  }

  row.appendChild(bubble);
  chatMessages.appendChild(row);
  requestAnimationFrame(() => row.classList.add("show"));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ─── Open existing chat ───────────────────────────────────────────────────────

async function openChat(chatId) {
  if (!chatMessages) return;
  chatMessages.innerHTML = "";

  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_URL}/${chatId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();

    if (data.success && data.chat?.messages) {
      // FIX: set currentChatId here so state is always consistent after load
      currentChatId = chatId;
      data.chat.messages.forEach((msg) => {
        createMessageBubble(
          msg.content || msg.text,
          msg.role === "assistant" ? "ai" : "user",
          msg.timestamp || msg.createdAt
        );
      });
    } else {
      startEmptyChat();
    }
  } catch (error) {
    console.error("openChat error:", error);
    showToast("Unable to load conversation", "error");
  }
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function showTypingIndicator() {
  if (!chatMessages) return;
  const typingDiv = document.createElement("div");
  typingDiv.className = "message-row ai";
  typingDiv.id = "typingIndicator";
  typingDiv.innerHTML = `
    <div class="message-bubble">
      <div class="typing-indicator"><span></span><span></span><span></span></div>
      <div class="message-meta"><span>Academix AI</span><span>Thinking...</span></div>
    </div>
  `;
  chatMessages.appendChild(typingDiv);
  requestAnimationFrame(() => typingDiv.classList.add("show"));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typing = document.getElementById("typingIndicator");
  if (typing) typing.remove();
}

// ─── Send message ─────────────────────────────────────────────────────────────

async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message || isSending) return;

  isSending = true;
  sendBtn.disabled = true;

  const welcome = document.querySelector(".welcome-screen");
  if (welcome) welcome.remove();

  createMessageBubble(message, "user", new Date().toISOString());
  messageInput.value = "";
  messageInput.style.height = "56px";
  showTypingIndicator();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ message, chatId: currentChatId }),
    });
    const data = await response.json();
    removeTypingIndicator();

    if (data.success) {
      currentChatId = data.chatId;
      createMessageBubble(data.response, "ai", new Date().toISOString());
      await loadChatHistory();
    } else {
      showToast(data.message || "Something went wrong", "error");
    }
  } catch (error) {
    console.error("sendMessage error:", error);
    removeTypingIndicator();
    showToast("Unable to connect to the server", "error");
  } finally {
    isSending = false;
    sendBtn.disabled = false;
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.replace("login.html");
}

// ─── Event wiring ─────────────────────────────────────────────────────────────

function attachEvents() {
  if (newChatBtn) newChatBtn.addEventListener("click", startEmptyChat);
  if (sendBtn) sendBtn.addEventListener("click", sendMessage);

  if (messageInput) {
    messageInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    messageInput.addEventListener("input", () => {
      messageInput.style.height = "auto";
      messageInput.style.height = `${messageInput.scrollHeight}px`;
    });
  }

  // FIX: was "menuBtn" — correct id is "sidebarToggleBtn"
  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener("click", () => toggleSidebar());
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", () => toggleSidebar(false));
  }

  // FIX: theme buttons use [data-theme-toggle] attribute, not .theme-toggle class
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });

  if (chatSearch) {
    chatSearch.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase();
      document.querySelectorAll(".chat-item").forEach((item) => {
        const title = item.querySelector(".chat-title")?.textContent?.toLowerCase() || "";
        item.style.display = title.includes(query) ? "flex" : "none";
      });
    });
  }

  // Logout buttons (sidebar + settings modal)
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  // FIX: settings modal had no event listeners — wired up all missing handlers
  const profileSettingsBtn = document.getElementById("profileSettingsBtn");
  if (profileSettingsBtn) profileSettingsBtn.addEventListener("click", openSettings);

  const settingsCloseBtn = document.getElementById("settingsCloseBtn");
  if (settingsCloseBtn) settingsCloseBtn.addEventListener("click", closeSettings);

  const settingsLogoutBtn = document.getElementById("settingsLogoutBtn");
  if (settingsLogoutBtn) settingsLogoutBtn.addEventListener("click", logout);

  const settingsBackdrop = document.querySelector("[data-close-modal]");
  if (settingsBackdrop) settingsBackdrop.addEventListener("click", closeSettings);

  // Escape key closes settings
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSettings();
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  initTheme();
  attachEvents();
  loadUserProfile();

  // FIX: showLoading(true) was called AFTER loadChatHistory() — it must come first
  showLoading(true);
  loadChatHistory();
  startEmptyChat();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
  }
});
