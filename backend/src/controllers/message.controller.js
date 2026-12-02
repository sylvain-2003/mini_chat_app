
const { db } = require("../config/db");


// ========================================
// 1. RECUPERER TOUS LES MESSAGES
// ========================================

exports.getMessages = async (req, res) => {
  try {
    const conversationId = Number(req.params.conversationId);
    const userId = Number(req.query.userId);

    // Vérifier les identifiants
    if (
      !Number.isInteger(conversationId) ||
      conversationId <= 0 ||
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants invalides."
      });
    }

    // Vérifier que l'utilisateur appartient à la conversation
    const [participant] = await db.execute(
      `SELECT id
       FROM conversation_participants
       WHERE conversation_id = ?
       AND user_id = ?`,
      [conversationId, userId]
    );

    if (participant.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Vous n'avez pas accès à cette conversation."
      });
    }

    // Récupérer les messages
    const [messages] = await db.execute(
      `SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        m.content,
        m.created_at,
        u.name AS sender_name

       FROM messages m

       INNER JOIN users u
         ON u.id = m.sender_id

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
};


// ========================================
// 2. ENVOYER UN MESSAGE
// ========================================

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, senderId, content } = req.body;

    const idConversation = Number(conversationId);
    const idSender = Number(senderId);

    // Vérifier les champs
    if (
      !Number.isInteger(idConversation) ||
      idConversation <= 0 ||
      !Number.isInteger(idSender) ||
      idSender <= 0 ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir des informations valides."
      });
    }

    const cleanContent = content.trim();

    if (cleanContent.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Le message ne doit pas dépasser 5000 caractères."
      });
    }

    // Vérifier que l'expéditeur participe à la conversation
    const [participant] = await db.execute(
      `SELECT id
       FROM conversation_participants
       WHERE conversation_id = ?
       AND user_id = ?`,
      [idConversation, idSender]
    );

    if (participant.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Vous ne participez pas à cette conversation."
      });
    }

    // Enregistrer le message dans MySQL
    const [result] = await db.execute(
      `INSERT INTO messages
       (conversation_id, sender_id, content)
       VALUES (?, ?, ?)`,
      [idConversation, idSender, cleanContent]
    );

    // Récupérer le message enregistré
    const [messages] = await db.execute(
      `SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        m.content,
        m.created_at,
        u.name AS sender_name

       FROM messages m

       INNER JOIN users u
         ON u.id = m.sender_id

       WHERE m.id = ?`,
      [result.insertId]
    );

    const newMessage = messages[0];

    // Préparer la diffusion en temps réel
    // Le membre 4 utilisera ces événements Socket.IO
    const io = req.app.get("io");

    if (io) {
      // Diffuser aux participants de la conversation,
      // sauf aux connexions de l'expéditeur
      io.to(`conversation:${idConversation}`)
        .except(`user:${idSender}`)
        .emit("message:receive", newMessage);

      // Récupérer les autres participants
      const [participants] = await db.execute(
        `SELECT user_id
         FROM conversation_participants
         WHERE conversation_id = ?
         AND user_id != ?`,
        [idConversation, idSender]
      );

      // Envoyer une notification à chaque destinataire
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
};
