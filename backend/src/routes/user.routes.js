
import express from "express";

import {
    getUsers,
    getUser
} from "../controllers/auth.controller.js";

const router = express.Router();

// Liste de tous les utilisateurs
router.get("/", getUsers);

// Recherche d'un utilisateur par son ID
router.get("/:userId", getUser);

export default router;
