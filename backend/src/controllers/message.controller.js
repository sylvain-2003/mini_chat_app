
import { db } from "../config/db.js";

// ========================================
// 1. RECUPERER TOUS LES MESSAGES
// ========================================

export async function getMessages(req, res) {
  try {
    const conversationId = Number(req.params.conversationId);
    const userId = Number(req.query.userId);

    if (
      !Number.isInteger(conversationId) || conversationId <= 0 ||
      !Number.isInteger(userId) || userId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants invalides."
      });
    }

    const [participant] = await db.execute(
      `SELECT id FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ?`,
      [conversationId, userId]
    );

    if (participant.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Vous n'avez pas accès à cette conversation."
      });
    }

    const [messages] = await db.execute(
      `SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        m.content,
        m.type,
        m.status,
        m.created_at,
        u.name AS sender_name
       FROM messages m
       INNER JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC, m.id ASC`,
      [conversationId]
    );

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });

  } catch (error) {
    console.error("Erreur getMessages :", error);
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des messages."
    });
  }
}

// ========================================
// 2. ENVOYER UN MESSAGE TEXTE OU VOCAL
// ========================================

export async function sendMessage(req, res) {
  try {
    const { conversationId, senderId, content } = req.body;

    const idConversation = Number(conversationId);
    const idSender = Number(senderId);

    if (
      !Number.isInteger(idConversation) || idConversation <= 0 ||
      !Number.isInteger(idSender) || idSender <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants invalides."
      });
    }

    const audioFile = req.files?.audio?.[0];
    const attachedFile = req.files?.file?.[0];

    const type = audioFile ? "audio" : attachedFile ? "file" : "text";
    const uploadedFile = audioFile || attachedFile;

    if (audioFile && !audioFile.mimetype.startsWith("audio/")) {
      return res.status(400).json({
        success: false,
        message: "Le fichier doit être un fichier audio."
      });
    }

    let cleanContent;

    if (type === "audio" || type === "file") {
      cleanContent = `/uploads/audio/${uploadedFile.filename}`;
    } else {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Veuillez saisir un message."
        });
      }

      cleanContent = content.trim();

      if (cleanContent.length > 5000) {
        return res.status(400).json({
          success: false,
          message: "Le message ne doit pas dépasser 5000 caractères."
        });
      }
    }

    const [participant] = await db.execute(
      `SELECT id FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ?`,
      [idConversation, idSender]
    );

    if (participant.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Vous ne participez pas à cette conversation."
      });
    }

    const [result] = await db.execute(
      `INSERT INTO messages
       (conversation_id, sender_id, content, type)
       VALUES (?, ?, ?, ?)`,
      [idConversation, idSender, cleanContent, type]
    );

    const [messages] = await db.execute(
      `SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        m.content,
        m.type,
        m.status,
        m.created_at,
        u.name AS sender_name
       FROM messages m
       INNER JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`,
      [result.insertId]
    );

    const newMessage = messages[0];
    const io = req.app.get("io");
    console.log("Socket IO disponible :", !!io);

    if (io) {
      io.to(`conversation:${idConversation}`)
        .except(`user:${idSender}`)
        .emit("message:receive", newMessage);

      const [participants] = await db.execute(
        `SELECT user_id FROM conversation_participants
         WHERE conversation_id = ? AND user_id != ?`,
        [idConversation, idSender]
      );

      participants.forEach((participant) => {
        io.to(`user:${participant.user_id}`)
          .emit("message:notification", {
            conversationId: idConversation,
            message: newMessage,
            senderName: newMessage.sender_name
          });
      });
    }

    return res.status(201).json({
      success: true,
      message: "Message envoyé avec succès.",
      data: newMessage
    });

  } catch (error) {
    console.error("Erreur sendMessage :", error);
    return res.status(500).json({
      success: false,
      message: "Erreur lors de l'envoi du message."
    });
  }
}
