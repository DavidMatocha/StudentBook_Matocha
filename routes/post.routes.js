const express = require("express");
const multer = require("multer");
const path = require("path");
const postController = require("../controllers/post.controller");
const { isAuthenticated } = require("../middleware/auth.middleware");

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "public", "uploads", "posts"),
  filename: (req, file, cb) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${suffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

router.get("/", isAuthenticated, postController.getAllPosts);
router.post("/", isAuthenticated, upload.single("image"), postController.createPost);
router.put("/:postId", isAuthenticated, upload.single("image"), postController.updatePost);
router.delete("/:postId", isAuthenticated, postController.deletePost);
router.post("/:postId/likes", isAuthenticated, postController.toggleLike);
router.post("/:postId/comments", isAuthenticated, postController.addComment);

module.exports = router;
