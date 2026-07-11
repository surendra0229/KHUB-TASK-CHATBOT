const mongoose = require("mongoose");

// ===============================
// Message Schema
// ===============================

const attachmentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["document", "image"],
      default: "document",
    },
    name: String,
    mimeType: String,
    size: Number,
    url: String,
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    attachment: attachmentSchema,

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

// ===============================
// Chat Conversation Schema
// ===============================

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      default: "New Chat",
      trim: true,
      maxlength: 100,
    },

    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Chat", chatSchema);