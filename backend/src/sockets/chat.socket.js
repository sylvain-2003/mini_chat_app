export function initializeChatSocket(io) {
  io.on("connection", (socket) => {
    console.log("Utilisateur connecté :", socket.id);

    socket.on("user:join", (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });

    socket.on("conversation:join", (conversationId) => {
      if (conversationId) {
        socket.join(`conversation:${conversationId}`);
      }
    });

    // Signaler un appel entrant
    socket.on("call:offer", ({ to, offer, type, from }) => {
      if (!to || !offer || !from) return;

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