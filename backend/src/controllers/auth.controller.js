
import { db } from "../config/db.js";

// 1. INSCRIPTION D'UN UTILISATEUR
export async function register(req, res) {
    try {
        const { name } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Le nom est obligatoire."
            });
        }

        const cleanName = name.trim();

        if (cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Le nom ne doit pas dépasser 100 caractères."
            });
        }

        const [existingUsers] = await db.execute(
            "SELECT id FROM users WHERE name = ?",
            [cleanName]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Ce nom est déjà utilisé."
            });
        }

        const [result] = await db.execute(
            "INSERT INTO users (name) VALUES (?)",
            [cleanName]
        );

        return res.status(201).json({
            success: true,
            message: "Inscription réussie !",
            user: {
                id: result.insertId,
                name: cleanName
            }
        });

    } catch (error) {
        console.error("Erreur inscription :", error);

        return res.status(500).json({
            success: false,
            message: "Erreur lors de l'inscription."
        });
    }
}

// 2. AFFICHER TOUS LES UTILISATEURS
export async function getUsers(req, res) {
    try {
        const [users] = await db.execute(
            `SELECT id, name, created_at
             FROM users
             ORDER BY name ASC`
        );

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Erreur récupération utilisateurs :", error);

        return res.status(500).json({
            success: false,
            message: "Impossible de récupérer les utilisateurs."
        });
    }
}

// 3. AFFICHER UN UTILISATEUR PAR SON ID
export async function getUser(req, res) {
    try {
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Identifiant utilisateur invalide."
            });
        }

        const [users] = await db.execute(
            `SELECT id, name, created_at
             FROM users
             WHERE id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Utilisateur introuvable."
            });
        }

        return res.status(200).json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error("Erreur récupération utilisateur :", error);

        return res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération de l'utilisateur."
        });
    }
}
