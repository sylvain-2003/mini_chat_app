import express from "express";

import {
    register,
    login,
    getUsers,
    getUser
} from "../controllers/auth.controller.js";

const router = express.Router();

// Inscription
router.post("/register", register);

// Connexion
router.post("/login", login);

// Liste des utilisateurs
router.get("/users", getUsers);

// Recherche par ID
router.get("/:userId", getUser);

export default router;