import "dotenv/config";
import app from "./app.js";
import { testConnection } from "./config/db.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
  await testConnection();
});