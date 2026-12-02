
import express from "express";

import {
    getConversations,
    createConversation
} from "../controllers/conversation.controller.js";

const router = express.Router();

// Afficher les discussions d'un utilisateur
router.get("/:userId", getConversations);

// Créer ou retrouver une discussion
router.post("/", createConversation);

export default router;

