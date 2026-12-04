import { db } from "../config/db.js";

// ========================================
// 1. AFFICHER LES CONVERSATIONS D'UN USER
// ========================================

export async function getConversations(req, res) {
  try {
    const userId = Number(req.params.userId);

    // Vérification de l'identifiant
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide."
      });
    }

    // Vérifier si l'utilisateur existe
    const [users] = await db.execute(
      "SELECT id FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable."
      });
    }

    // Récupérer les conversations
    const [conversations] = await db.execute(
      `SELECT
        c.id AS conversation_id,
        u.id AS user_id,
        u.name AS user_name,
        u.email AS email,
        u.photo,

        (
          SELECT m.content
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC, m.id DESC
          LIMIT 1
        ) AS last_message,

        (
          SELECT m.created_at
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC, m.id DESC
          LIMIT 1
        ) AS last_message_at

      FROM conversations c

      INNER JOIN conversation_participants cp1
        ON cp1.conversation_id = c.id

      INNER JOIN conversation_participants cp2
        ON cp2.conversation_id = c.id

      INNER JOIN users u
        ON u.id = cp2.user_id

      WHERE cp1.user_id = ?
        AND cp2.user_id != ?

      ORDER BY last_message_at DESC, c.id DESC`,
      [userId, userId]
    );

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations
    });

  } catch (error) {
    console.error("Erreur getConversations :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des conversations."
    });
  }
}


// ========================================
// 2. CREER OU RETROUVER UNE CONVERSATION
// ========================================

export async function createConversation(req, res) {
  let connection;

  try {
    connection = await db.getConnection();

    const { userId, otherUserId } = req.body || {};

    const firstUserId = Number(userId);
    const secondUserId = Number(otherUserId);

    // Vérifier les identifiants
    if (
      !Number.isInteger(firstUserId) ||
      !Number.isInteger(secondUserId) ||
      firstUserId <= 0 ||
      secondUserId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants utilisateurs invalides."
      });
    }

    // Un utilisateur ne peut pas discuter avec lui-même
    if (firstUserId === secondUserId) {
      return res.status(400).json({
        success: false,
        message: "Vous ne pouvez pas discuter avec vous-même."
      });
    }

    await connection.beginTransaction();

    // Verrouiller les deux utilisateurs pour limiter
    // les créations simultanées de doublons
    const [users] = await connection.execute(
      `SELECT id FROM users
       WHERE id IN (?, ?)
       ORDER BY id
       FOR UPDATE`,
      [firstUserId, secondUserId]
    );

    if (users.length !== 2) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Un ou plusieurs utilisateurs sont introuvables."
      });
    }

    // Chercher une conversation existante entre les deux users
    const [existingConversation] = await connection.execute(
      `SELECT c.id
       FROM conversations c

       INNER JOIN conversation_participants cp1
         ON cp1.conversation_id = c.id

       INNER JOIN conversation_participants cp2
         ON cp2.conversation_id = c.id

       WHERE cp1.user_id = ?
         AND cp2.user_id = ?

         AND (
           SELECT COUNT(*)
           FROM conversation_participants cp3
           WHERE cp3.conversation_id = c.id
         ) = 2

       LIMIT 1`,
      [firstUserId, secondUserId]
    );

    // Si elle existe déjà, on la retourne
    if (existingConversation.length > 0) {
      const conversationId = existingConversation[0].id;

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Cette conversation existe déjà.",
        conversationId
      });
    }

    // Sinon, créer la conversation
    const [newConversation] = await connection.execute(
      "INSERT INTO conversations () VALUES ()"
    );

    const conversationId = newConversation.insertId;

    // Ajouter les deux participants
    await connection.execute(
      `INSERT INTO conversation_participants
       (conversation_id, user_id)
       VALUES (?, ?), (?, ?)`,
      [
        conversationId,
        firstUserId,
        conversationId,
        secondUserId
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Conversation créée avec succès.",
      conversationId
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Erreur createConversation :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur lors de la création de la conversation."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
}