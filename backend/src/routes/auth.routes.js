
const express = require("express");
const router = express.Router();

const {
  register,
  getUsers,
  getUser
} = require("../controllers/auth.controller");

router.post("/register", register);
router.get("/users", getUsers);
router.get("/:userId", getUser);

module.exports = router;
