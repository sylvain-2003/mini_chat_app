
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),

    ssl: {
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function testConnection() {
    let connection;

    try {
        connection = await db.getConnection();
        console.log("Connexion TiDB réussie !");
        console.log("DB_NAME reçu :", JSON.stringify(process.env.DB_NAME));

        const [rows] = await connection.query("SELECT DATABASE() AS db");
        console.log("Base réellement utilisée :", rows[0].db);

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