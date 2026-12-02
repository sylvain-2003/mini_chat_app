
import express from "express";

import {
    register,
    getUsers,
    getUser
} from "../controllers/auth.controller.js";

const router = express.Router();

// Inscription d'un utilisateur
router.post("/register", register);

// Liste de tous les utilisateurs
router.get("/users", getUsers);

// Recherche d'un utilisateur par son ID
router.get("/:userId", getUser);

export default router;
