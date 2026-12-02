
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mini_chat_db",
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function testConnection() {
    let connection;

    try {
        connection = await db.getConnection();
        console.log("Connexion MySQL réussie !");
        console.log("Base de données :", process.env.DB_NAME || "mini_chat_db");
        return true;
    } catch (error) {
        console.error("Erreur MySQL :", error.message);
        return false;
    } finally {
        if (connection) {
            connection.release();
        }
    }
}
