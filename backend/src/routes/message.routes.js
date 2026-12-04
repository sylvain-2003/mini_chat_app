import express from "express";
import multer from "multer";

import {
  getMessages,
  sendMessage
} from "../controllers/message.controller.js";

const router = express.Router();

const upload = multer({
  dest: "uploads/audio/",
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

router.get("/:conversationId", getMessages);
router.post(
  "/",
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "file", maxCount: 1 }
  ]),
  sendMessage
);

export default router;