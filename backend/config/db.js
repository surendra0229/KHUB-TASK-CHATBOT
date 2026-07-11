const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/AIChatBot");
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("⚠️ MongoDB connection failed:", error.message);
  }
};

module.exports = connectDB;