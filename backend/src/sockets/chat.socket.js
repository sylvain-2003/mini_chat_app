
import { db } from "../config/db.js";

export function initializeChatSocket(io) {
  io.on("connection", (socket) => {
    console.log("Utilisateur connecté :", socket.id);

    socket.on("user:join", (userId) => {
      if (userId) {
        console.log("Utilisateur rejoint la salle :", userId);
        socket.join(`user:${userId}`);
      }
    });

    socket.on("conversation:join", (conversationId) => {
      if (conversationId) {
        socket.join(`conversation:${conversationId}`);
      }
    });

    // Message reçu
    socket.on("message:delivered", async ({ messageId, senderId }) => {
      if (!messageId || !senderId) return;

      try {
        await db.execute(
          `UPDATE messages
           SET status = 'delivered'
           WHERE id = ? AND sender_id = ? AND status = 'sent'`,
          [messageId, senderId]
        );

        io.to(`user:${senderId}`).emit("message:status", {
          messageId,
          status: "delivered"
        });
      } catch (error) {
        console.error("Erreur statut delivered :", error);
      }
    });

    // Message lu
    socket.on("message:read", async ({ messageId, senderId }) => {
      if (!messageId || !senderId) return;

      try {
        await db.execute(
          `UPDATE messages
           SET status = 'read'
           WHERE id = ? AND sender_id = ? AND status != 'read'`,
          [messageId, senderId]
        );

        io.to(`user:${senderId}`).emit("message:status", {
          messageId,
          status: "read"
        });
      } catch (error) {
        console.error("Erreur statut read :", error);
      }
    });

    // Signaler un appel entrant
    socket.on("call:offer", ({ to, offer, type, from }) => {
      if (!to || !offer || !from) return;

      console.log("Appel envoyé vers :", to, "Depuis :", from);

      io.to(`user:${to}`).emit("call:incoming", {
        from,
        offer,
        type
      });
    });

    // Répondre à un appel
    socket.on("call:answer", ({ to, answer }) => {
      if (!to || !answer) return;
      io.to(`user:${to}`).emit("call:answered", { answer });
    });

    // Transmettre les candidats WebRTC
    socket.on("call:ice-candidate", ({ to, candidate }) => {
      if (!to || !candidate) return;
      io.to(`user:${to}`).emit("call:ice-candidate", { candidate });
    });

    // Terminer un appel
    socket.on("call:end", ({ to }) => {
      if (!to) return;
      io.to(`user:${to}`).emit("call:ended");
    });

    socket.on("disconnect", () => {
      console.log("Utilisateur déconnecté :", socket.id);
    });
  });
}
