
const express = require("express");

const router = express.Router();

const {
  getConversations,
  createConversation
} = require("../controllers/conversation.controller");

// GET : afficher les discussions d'un utilisateur
router.get("/:userId", getConversations);

// POST : créer ou retrouver une discussion
router.post("/", createConversation);

module.exports = router;
