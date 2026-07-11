const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  sendMessage,
  getChats,
  getChatById,
  deleteChat,
  renameChat,
  uploadAttachment,
} = require("../controllers/chatController");

const uploadsDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${Date.now()}-${safeName}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isImage = /image\/(jpeg|jpg|png|webp)/i.test(file.mimetype);
    const isDocument = /application\/(pdf|msword)|text\/plain|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/i.test(file.mimetype);

    if (isImage || isDocument) {
      cb(null, true);
      return;
    }

    cb(new Error("Unsupported file type"));
  },
});

router.post("/", auth, sendMessage);
router.post(
  "/upload",
  auth,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || "Invalid file upload",
        });
      }
      next();
    });
  },
  uploadAttachment
);
router.get("/", auth, getChats);
router.get("/:id", auth, getChatById);
router.put("/:id", auth, renameChat);
router.delete("/:id", auth, deleteChat);

module.exports = router;
