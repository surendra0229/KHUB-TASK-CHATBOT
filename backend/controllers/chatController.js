const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Chat = require("../models/Chat");
const generateAIResponse = require("../services/groq");

const generateChatTitle = (message) => {
  const cleanedTitle = (message || "")
    .trim()
    .replace(/\s+/g, " ");

  if (!cleanedTitle) {
    return "New Chat";
  }

  return cleanedTitle.length > 50
    ? `${cleanedTitle.substring(0, 47)}...`
    : cleanedTitle;
};

const createMessage = (role, content, attachment = null) => ({
  role,
  content,
  attachment,
  timestamp: new Date(),
});

const validateAttachment = (file, kind) => {
  const normalizedKind = kind === "image" ? "image" : "document";
  const ext = path.extname(file.originalname || "").toLowerCase();
  const fileSize = file.size || 0;
  const maxSize = 10 * 1024 * 1024;

  if (fileSize > maxSize) {
    return {
      valid: false,
      message: "File is too large. Please choose a file smaller than 10MB.",
    };
  }

  if (normalizedKind === "image") {
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp"];
    const allowedMime = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedExts.includes(ext) || !allowedMime.includes(file.mimetype)) {
      return {
        valid: false,
        message: "Please upload a valid image file (JPG, JPEG, PNG, or WEBP).",
      };
    }
  } else {
    const allowedExts = [".pdf", ".doc", ".docx", ".txt"];
    const allowedMime = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (!allowedExts.includes(ext) || !allowedMime.includes(file.mimetype)) {
      return {
        valid: false,
        message: "Please upload a valid document (PDF, DOC, DOCX, or TXT).",
      };
    }
  }

  return { valid: true };
};

exports.sendMessage = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { message, chatId } = req.body;
    const cleanedMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanedMessage) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    if (chatId && !mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    let chat = null;

    if (chatId) {
      chat = await Chat.findOne({
        _id: chatId,
        user: userId,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }
    }

    if (!chat) {
      chat = await Chat.create({
        user: userId,
        title: generateChatTitle(cleanedMessage),
        messages: [],
      });
    }

    // Capture history BEFORE appending the new user message.
    // This prevents a duplicate user turn at the end of the Groq context.
    const historyBeforeNewMessage = [...chat.messages];
    chat.messages.push(createMessage("user", cleanedMessage));

    let aiResponse = "";

    try {
      aiResponse = await generateAIResponse(cleanedMessage, historyBeforeNewMessage);
    } catch (error) {
      console.error("Groq Error:", error.message);
      aiResponse = "Sorry, I could not generate a response right now. Please try again.";
    }

    chat.messages.push(createMessage("assistant", aiResponse));
    await chat.save();

    res.status(200).json({
      success: true,
      chatId: chat._id,
      response: aiResponse,
      messages: chat.messages,
      chat: {
        id: chat._id,
        title: chat.title,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error("Chat Controller Error:", error);
    res.status(500).json({
      success: false,
      message: "Database or server error",
    });
  }
};

exports.uploadAttachment = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file was uploaded.",
      });
    }

    const { chatId, kind = "document" } = req.body;
    const normalizedKind = kind === "image" ? "image" : "document";
    const validation = validateAttachment(req.file, normalizedKind);

    if (!validation.valid) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const safeFileName = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9.-]/g, "_");
    const fileUrl = `/uploads/${req.file.filename}`;
    const attachment = {
      type: normalizedKind,
      name: safeFileName,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: fileUrl,
    };

    const promptText = normalizedKind === "image"
      ? `The user shared an image named ${safeFileName}. Acknowledge the upload and offer help analyzing it.`
      : `The user uploaded a document named ${safeFileName}. Acknowledge the upload and offer help reviewing it.`;

    let chat = null;

    if (chatId && mongoose.Types.ObjectId.isValid(chatId)) {
      chat = await Chat.findOne({
        _id: chatId,
        user: userId,
      });
    }

    if (!chat) {
      chat = await Chat.create({
        user: userId,
        title: generateChatTitle(normalizedKind === "image" ? `Image: ${safeFileName}` : `Document: ${safeFileName}`),
        messages: [],
      });
    }

    const userContent = normalizedKind === "image"
      ? `Shared an image: ${safeFileName}`
      : `Uploaded a document: ${safeFileName}`;

    // Capture history BEFORE appending the new user message.
    const historyBeforeUpload = [...chat.messages];
    chat.messages.push(createMessage("user", userContent, attachment));

    let aiResponse = "";

    try {
      aiResponse = await generateAIResponse(promptText, historyBeforeUpload);
    } catch (error) {
      console.error("Groq Error:", error.message);
      aiResponse = normalizedKind === "image"
        ? "Thanks for sharing the image. I can help analyze it or answer questions about it."
        : "Thanks for uploading the document. I can help summarize it or answer questions about it.";
    }

    chat.messages.push(createMessage("assistant", aiResponse));
    await chat.save();

    res.status(200).json({
      success: true,
      chatId: chat._id,
      response: aiResponse,
      attachment,
      message: userContent,
      chat: {
        id: chat._id,
        title: chat.title,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error("Upload Attachment Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to upload file",
    });
  }
};

exports.getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user.id }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      chats: chats.map((chat) => ({
        id: chat._id,
        title: chat.title,
        messageCount: chat.messages.length,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      })),
    });
  } catch (error) {
    console.error("Get Chats Error:", error);
    res.status(500).json({
      success: false,
      message: "Database or server error",
    });
  }
};

exports.getChatById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await Chat.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.status(200).json({
      success: true,
      chat: {
        id: chat._id,
        title: chat.title,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get Chat Error:", error);
    res.status(500).json({
      success: false,
      message: "Database or server error",
    });
  }
};

exports.renameChat = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const cleanedTitle = typeof title === "string" ? title.trim() : "";

    if (!cleanedTitle) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await Chat.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    chat.title = cleanedTitle.substring(0, 100);
    await chat.save();

    res.status(200).json({
      success: true,
      message: "Conversation renamed successfully",
      chat: {
        id: chat._id,
        title: chat.title,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error("Rename Chat Error:", error);
    res.status(500).json({
      success: false,
      message: "Database or server error",
    });
  }
};

exports.deleteChat = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
    }

    const chat = await Chat.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.error("Delete Chat Error:", error);
    res.status(500).json({
      success: false,
      message: "Database or server error",
    });
  }
};
