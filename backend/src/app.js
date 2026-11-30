
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API Mini Chat DAYAL ENTERPRISES operationnelle !"
    });
});

// Routes d'authentification
app.use("/api/auth", authRoutes);

// Routes des utilisateurs
app.use("/api/users", userRoutes);

export default app;
