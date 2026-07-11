const toast = document.getElementById("toast");
const loadingScreen = document.getElementById("loadingScreen");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const chatMessages = document.getElementById("chatMessages");
const newChatBtn = document.getElementById("newChatBtn");
const historyBox = document.getElementById("chatHistory");
const chatSearch = document.getElementById("chatSearch");
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const API_URL = "http://localhost:5000/api/chat";

let currentChatId = null;
let isSending = false;

function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
  }
}

function showLoading(state) {
  if (!loadingScreen) return;
  loadingScreen.classList.toggle("hidden", !state);
}

function showToast(message, type = "success") {
  if (!toast) return;
  toast.innerText = message;
  toast.className = `toast ${type}`;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function getUserData() {
  const user = localStorage.getItem("user");
  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error("Invalid user data", error);
    return null;
  }
}

function loadUserProfile() {
  const user = getUserData();
  const usernameElement = document.getElementById("username");
  const emailElement = document.getElementById("userEmail");

  if (usernameElement) {
    usernameElement.innerText = user?.username || "User";
  }

  if (emailElement) {
    emailElement.innerText = user?.email || "";
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    const icon = button.querySelector("i");
    if (icon) {
      icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
    const label = button.querySelector("span");
    if (label) {
      label.innerText = isDark ? "Light mode" : "Dark mode";
    }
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

function toggleSidebar(force) {
  if (!sidebar || !sidebarOverlay) return;
  const shouldOpen = typeof force === "boolean" ? force : !sidebar.classList.contains("open");
  sidebar.classList.toggle("open", shouldOpen);
  sidebarOverlay.classList.toggle("show", shouldOpen);
}

function formatDateLabel(dateValue) {
  const target = new Date(dateValue);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const sameDay = target.toDateString() === today.toDateString();
  const sameYesterday = target.toDateString() === yesterday.toDateString();

  if (sameDay) return "Today";
  if (sameYesterday) return "Yesterday";
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);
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
    console.error(error);
    showToast("Unable to load chat history", "error");
  } finally {
    showLoading(false);
  }
}

function displayPreviousChats(chats) {
  if (!historyBox) return;
  historyBox.innerHTML = "";

  const sortedChats = [...chats].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  const grouped = groupChats(sortedChats);

  Object.entries(grouped).forEach(([label, items]) => {
    if (!items.length) return;

    const group = document.createElement("div");
    group.className = "chat-group";
    const labelEl = document.createElement("div");
    labelEl.className = "chat-group-label";
    labelEl.innerText = label;
    group.appendChild(labelEl);

    items.forEach((chat) => {
      group.appendChild(createHistoryItem(chat));
    });

    historyBox.appendChild(group);
  });
}

function createHistoryItem(chat) {
  const item = document.createElement("div");
  item.className = "chat-item";
  item.dataset.id = chat.id || chat._id;

  const title = chat.title || "New Chat";
  const dateText = new Date(chat.updatedAt || chat.createdAt).toLocaleDateString([], { month: "short", day: "numeric" });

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
    document.querySelectorAll(".chat-item").forEach((entry) => entry.classList.remove("active"));
    item.classList.add("active");
    currentChatId = chat.id || chat._id;
    await openChat(chat.id || chat._id);
    if (window.innerWidth < 900) toggleSidebar(false);
  });

  const actionButtons = item.querySelectorAll(".chat-action-btn");
  actionButtons.forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.stopPropagation();
      const action = button.dataset.action;
      if (action === "delete") {
        const confirmDelete = window.confirm("Delete this conversation?");
        if (!confirmDelete) return;
        await deleteChat(chat.id || chat._id);
      } else if (action === "rename") {
        const nextTitle = window.prompt("Rename conversation", title);
        if (!nextTitle || !nextTitle.trim()) return;
        await renameChat(chat.id || chat._id, nextTitle.trim());
      }
    });
  });

  return item;
}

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
    console.error(error);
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
    console.error(error);
    showToast("Unable to rename chat", "error");
  }
}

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
        messageInput.value = chip.innerText;
        messageInput.focus();
      }
    });
  });
}

function createMessageBubble(text, sender, createdAt = null) {
  const row = document.createElement("div");
  row.className = `message-row ${sender}`;
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";

  const safeText = typeof text === "string" ? text : "";
  const timeText = createdAt ? new Date(createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (sender === "user") {
    bubble.innerHTML = `<div>${safeText}</div><div class="message-meta"><span>You</span><span>${timeText}</span></div>`;
  } else {
    const parsedContent = marked.parse(safeText || "");
    bubble.innerHTML = `<div>${parsedContent}</div><div class="message-meta"><span>Academix AI</span><span>${timeText}</span><button class="copy-btn" type="button"><i class="fa-solid fa-copy"></i> Copy</button></div>`;
  }

  row.appendChild(bubble);
  chatMessages.appendChild(row);
  requestAnimationFrame(() => row.classList.add("show"));
  chatMessages.scrollTop = chatMessages.scrollHeight;

  if (sender === "ai") {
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
        } catch (error) {
          console.error(error);
          showToast("Copy failed", "error");
        }
      });
    }
  }
}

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
      data.chat.messages.forEach((message) => {
        createMessageBubble(message.content || message.text, message.role === "assistant" ? "ai" : "user", message.timestamp || message.createdAt);
      });
    } else {
      startEmptyChat();
    }
  } catch (error) {
    console.error(error);
    showToast("Unable to load conversation", "error");
  }
}

function showTypingIndicator() {
  if (!chatMessages) return;
  const typingDiv = document.createElement("div");
  typingDiv.className = "message-row ai";
  typingDiv.innerHTML = `
    <div class="message-bubble">
      <div class="typing-indicator"><span></span><span></span><span></span></div>
      <div class="message-meta"><span>Academix AI</span><span>Thinking...</span></div>
    </div>
  `;
  typingDiv.id = "typingIndicator";
  chatMessages.appendChild(typingDiv);
  requestAnimationFrame(() => typingDiv.classList.add("show"));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typing = document.getElementById("typingIndicator");
  if (typing) typing.remove();
}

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
    console.error(error);
    removeTypingIndicator();
    showToast("Unable to connect to the server", "error");
  } finally {
    isSending = false;
    sendBtn.disabled = false;
  }
}

function attachEvents() {
  if (newChatBtn) {
    newChatBtn.addEventListener("click", startEmptyChat);
  }

  if (sendBtn) {
    sendBtn.addEventListener("click", sendMessage);
  }

  if (messageInput) {
    messageInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });

    messageInput.addEventListener("input", () => {
      messageInput.style.height = "auto";
      messageInput.style.height = `${messageInput.scrollHeight}px`;
    });
  }

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", toggleTheme);
  });

  if (menuBtn) {
    menuBtn.addEventListener("click", () => toggleSidebar());
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", () => toggleSidebar(false));
  }

  if (chatSearch) {
    chatSearch.addEventListener("input", (event) => {
      const query = event.target.value.toLowerCase();
      document.querySelectorAll(".chat-item").forEach((item) => {
        const title = item.querySelector(".chat-title")?.textContent?.toLowerCase() || "";
        item.style.display = title.includes(query) ? "flex" : "none";
      });
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  initTheme();
  attachEvents();
  loadUserProfile();
  loadChatHistory();
  startEmptyChat();
  showLoading(true);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
  }
});
