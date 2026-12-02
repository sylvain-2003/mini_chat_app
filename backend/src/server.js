
require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const { testConnection } = require("./config/db");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Un utilisateur est connecté :", socket.id);
});

async function startServer() {
  const connected = await testConnection();

  if (!connected) {
    console.error("Serveur non démarré : vérifiez MySQL.");
    process.exit(1);
  }

  server.listen(PORT, () => {
    console.log(`Serveur Mini Chat lancé sur http://localhost:${PORT}`);
  });
}

startServer();
