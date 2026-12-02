
import express from "express";

import {
    getMessages,
    sendMessage
} from "../controllers/message.controller.js";

const router = express.Router();

// Récupérer les messages d'une conversation
router.get("/:conversationId", getMessages);

// Envoyer un message
router.post("/", sendMessage);

export default router;
