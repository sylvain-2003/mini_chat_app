import { initializeChatSocket } from "./sockets/chat.socket.js";
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import { testConnection } from "./config/db.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
    }
});

app.set("io", io);

initializeChatSocket(io);

async function startServer() {
    const connected = await testConnection();

    if (!connected) {
        console.error("Serveur non démarré : vérifiez MySQL.");
        process.exit(1);
    }

    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Serveur Mini Chat lancé sur le port ${PORT}`);
        console.log(`Adresse réseau : http://10.0.10.138:${PORT}`);
    });
}

startServer();
