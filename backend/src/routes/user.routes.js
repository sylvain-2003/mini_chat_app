
import express from "express";
import multer from "multer";

import {
  getUsers,
  getUser,
  updateProfilePhoto
} from "../controllers/auth.controller.js";

const router = express.Router();

const upload = multer({
  dest: "uploads/profiles/",
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Le fichier doit être une image."));
    }
  }
});

router.get("/", getUsers);
router.get("/:userId", getUser);

router.patch("/:userId/photo", upload.single("photo"), updateProfilePhoto);

export default router;
