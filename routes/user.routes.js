const express = require("express");
const userController = require("../controllers/user.controller");
const { isAuthenticated } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", isAuthenticated, userController.getAllUsers);
router.get("/:id", isAuthenticated, userController.getUserDetail);

module.exports = router;
