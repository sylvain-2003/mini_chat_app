
import { useEffect, useState } from "react";
import { socket } from "../socket";

export function ChatWindow({ conversationId, initialMessages = [] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages, conversationId]);

  useEffect(() => {
    if (!conversationId) return;

    socket.emit("conversation:join", { conversationId });

    const handleWindowMessage = (message) => {
      if (message.conversationId === conversationId) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message]
        );
      }
    };

    socket.on("message:new", handleWindowMessage);

    return () => {
      socket.emit("conversation:leave", { conversationId });
      socket.off("message:new", handleWindowMessage);
    };
  }, [conversationId]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !conversationId) return;

    socket.emit(
      "message:send",
      { conversationId, content: text },
      (ack) => {
        if (ack?.ok && ack.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === ack.message.id) ? prev : [...prev, ack.message]
          );
        }
      }
    );

    setDraft("");
  };

  return (
    <div>
      <div className="messages-list">
        {messages.map((msg) => (
          <div key={msg.id}>
            <strong>{msg.senderName} :</strong> {msg.content}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Écrire un message..."
        />
        <button type="submit">Envoyer</button>
      </form>
    </div>
  );
}