const express = require("express");
const multer = require("multer");
const path = require("path");
const authController = require("../controllers/auth.controller");

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "public", "uploads", "users"),
  filename: (req, file, cb) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${suffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

router.post("/register", upload.single("photo"), authController.register);
router.post("/login", authController.login);
router.get("/logout", authController.logout);
router.get("/me", authController.me);

module.exports = router;
