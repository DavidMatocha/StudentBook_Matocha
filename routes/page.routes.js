const express = require("express");
const path = require("path");
const {
  requireAuthPage,
  requireGuestPage
} = require("../middleware/auth.middleware");

const router = express.Router();
const publicDir = path.join(__dirname, "..", "public");

router.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/wall");
  }

  return res.redirect("/login");
});

router.get("/login", requireGuestPage, (req, res) => {
  res.sendFile(path.join(publicDir, "login.html"));
});

router.get("/register", requireGuestPage, (req, res) => {
  res.sendFile(path.join(publicDir, "register.html"));
});

router.get("/wall", requireAuthPage, (req, res) => {
  res.sendFile(path.join(publicDir, "wall.html"));
});

router.get("/users", requireAuthPage, (req, res) => {
  res.sendFile(path.join(publicDir, "users.html"));
});

router.get("/users/:id", requireAuthPage, (req, res) => {
  res.sendFile(path.join(publicDir, "user-detail.html"));
});

module.exports = router;
