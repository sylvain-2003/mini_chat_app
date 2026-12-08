
import { db } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// 1. INSCRIPTION D'UN UTILISATEUR

export async function register(req, res) {
    try {
        const { name, password, email } = req.body;

        if (!name?.trim() || !password || !email?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Le nom, l'adresse e-mail et le mot de passe sont obligatoires."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (
            cleanName.length > 100 ||
            password.length < 8 ||
            cleanEmail.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Nom, adresse e-mail ou mot de passe invalide."
            });
        }

        const [existingUsers] = await db.execute(
            "SELECT id FROM users WHERE name = ? OR email = ?",
            [cleanName, cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Ce nom ou cette adresse e-mail est déjà utilisé."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [cleanName, cleanEmail, hashedPassword]
        );

        return res.status(201).json({
            success: true,
            message: "Inscription réussie !",
            user: {
                id: result.insertId,
                name: cleanName,
                email: cleanEmail,
                photo: null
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
        `SELECT id, name, email, photo, created_at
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
            `SELECT id, name, email, photo, created_at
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

// 4. CONNEXION D'UN UTILISATEUR
export async function login(req, res) {
    try {
        const { name, password } = req.body;

        if (!name?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Nom et mot de passe obligatoires."
            });
        }

        const [users] = await db.execute(
            "SELECT id, name, email, password, photo FROM users WHERE name = ?",
            [name.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Identifiants incorrects."
            });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Identifiants incorrects."
            });
        }

        const token = jwt.sign(
            { id: user.id, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            message: "Connexion réussie !",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                photo: user.photo
            }
        });

    } catch (error) {
        console.error("Erreur connexion :", error);
        return res.status(500).json({
            success: false,
            message: "Erreur lors de la connexion."
        });
    }
}
// MODIFIER LA PHOTO DE PROFIL
export const updateProfilePhoto = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Aucune photo sélectionnée."
      });
    }

    const photo = `/uploads/profiles/${req.file.filename}`;

    const [result] = await db.execute(
        "UPDATE users SET photo = ? WHERE id = ?",
        [photo, Number(userId)]
    );

    console.log("Photo enregistrée :", result.affectedRows, photo);

    res.json({
      success: true,
      message: "Photo de profil mise à jour.",
      photo
    });
  } catch (error) {
    console.error("Erreur photo de profil :", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour de la photo."
    });
  }
};