
const express = require("express");

const router = express.Router();

const {
  getMessages,
  sendMessage
} = require("../controllers/message.controller");

// GET : récupérer les messages d'une conversation
router.get("/:conversationId", getMessages);

// POST : envoyer un message
router.post("/", sendMessage);

module.exports = router;
