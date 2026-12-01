
import { Server } from "socket.io";

const io = new Server(5175, {
  cors: { origin: "*" },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  // Vérifiez le JWT ici et attachez l'utilisateur au socket
  const user = verifyToken(token);
  if (!user) return next(new Error("Unauthorized"));
  socket.data.user = user;
  next();
});

io.on("connection", (socket) => {
  const userId = socket.data.user.id;

  // Salle dédiée aux notifications & badges de cet utilisateur
  socket.join(`user:${userId}`);

  socket.on("conversation:join", ({ conversationId }) => {
    socket.join(`conversation:${conversationId}`);
  });

  socket.on("conversation:leave", ({ conversationId }) => {
    socket.leave(`conversation:${conversationId}`);
  });

  socket.on("message:send", async ({ conversationId, content }, ack) => {
    // 1. Persister en base et récupérer les participants de la conversation
    const savedMessage = await db.messages.create({
      conversationId,
      senderId: userId,
      senderName: socket.data.user.name,
      content,
    });
    const participantIds = await db.conversations.getParticipantIds(conversationId);

    // 2. Diffuser en temps réel dans la salle de discussion
    io.to(`conversation:${conversationId}`).emit("message:new", savedMessage);

    // 3. Notifier chaque participant sur sa salle personnelle (badge + sonnerie/toast)
    for (const memberId of participantIds) {
      if (memberId !== userId) {
        io.to(`user:${memberId}`).emit("message:new", savedMessage);
      }
    }

    if (ack) ack({ ok: true, message: savedMessage });
  });
});