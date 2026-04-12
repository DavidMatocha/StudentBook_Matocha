const pool = require("../db/db");

const mapPosts = (posts, comments, likes, currentUserId) => {
  const commentsByPostId = comments.reduce((acc, comment) => {
    acc[comment.post_id] ||= [];
    acc[comment.post_id].push(comment);
    return acc;
  }, {});

  const likesByPostId = likes.reduce((acc, like) => {
    acc[like.post_id] ||= [];
    acc[like.post_id].push(like);
    return acc;
  }, {});

  return posts.map((post) => {
    const postLikes = likesByPostId[post.id] || [];

    return {
      ...post,
      like_count: postLikes.length,
      liked_by_current_user: postLikes.some((like) => like.user_id === currentUserId),
      liked_users: postLikes,
      comments: commentsByPostId[post.id] || []
    };
  });
};

const loadPostsBundle = async (whereClause = "", params = [], currentUserId = null) => {
  const [posts] = await pool.execute(
    `
      SELECT
        posts.id,
        posts.user_id,
        posts.title,
        posts.content,
        posts.image,
        posts.created_at,
        users.username,
        users.first_name,
        users.last_name,
        users.photo
      FROM posts
      JOIN users ON posts.user_id = users.id
      ${whereClause}
      ORDER BY posts.created_at DESC
    `,
    params
  );

  if (posts.length === 0) {
    return [];
  }

  const postIds = posts.map((post) => post.id);
  const placeholders = postIds.map(() => "?").join(", ");

  const [comments] = await pool.execute(
    `
      SELECT
        comments.id,
        comments.post_id,
        comments.user_id,
        comments.content,
        comments.created_at,
        users.username,
        users.first_name,
        users.last_name,
        users.photo
      FROM comments
      JOIN users ON comments.user_id = users.id
      WHERE comments.post_id IN (${placeholders})
      ORDER BY comments.created_at DESC
    `,
    postIds
  );

  const [likes] = await pool.execute(
    `
      SELECT
        post_likes.id,
        post_likes.post_id,
        post_likes.user_id,
        post_likes.created_at,
        users.username,
        users.first_name,
        users.last_name
      FROM post_likes
      JOIN users ON post_likes.user_id = users.id
      WHERE post_likes.post_id IN (${placeholders})
      ORDER BY post_likes.created_at DESC
    `,
    postIds
  );

  return mapPosts(posts, comments, likes, currentUserId);
};

exports.getAllPosts = async (req, res) => {
  try {
    const posts = await loadPostsBundle("", [], req.session.user.id);
    res.json(posts);
  } catch (error) {
    console.error("Chyba načítání příspěvků:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const image = req.file ? `/uploads/posts/${req.file.filename}` : null;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Nadpis i obsah příspěvku jsou povinné." });
    }

    await pool.execute(
      "INSERT INTO posts (user_id, title, content, image) VALUES (?, ?, ?, ?)",
      [req.session.user.id, title.trim(), content.trim(), image]
    );

    res.status(201).json({ message: "Příspěvek byl vytvořen." });
  } catch (error) {
    console.error("Chyba vytváření příspěvku:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { title, content } = req.body;
    const [posts] = await pool.execute("SELECT id, user_id, image FROM posts WHERE id = ?", [
      postId
    ]);

    if (posts.length === 0) {
      return res.status(404).json({ message: "Příspěvek nebyl nalezen." });
    }

    if (posts[0].user_id !== req.session.user.id) {
      return res.status(403).json({ message: "Můžeš upravovat jen své příspěvky." });
    }

    await pool.execute(
      "UPDATE posts SET title = ?, content = ?, image = ? WHERE id = ?",
      [
        title?.trim(),
        content?.trim(),
        req.file ? `/uploads/posts/${req.file.filename}` : posts[0].image,
        postId
      ]
    );

    res.json({ message: "Příspěvek byl upraven." });
  } catch (error) {
    console.error("Chyba úpravy příspěvku:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const [posts] = await pool.execute("SELECT id, user_id FROM posts WHERE id = ?", [postId]);

    if (posts.length === 0) {
      return res.status(404).json({ message: "Příspěvek nebyl nalezen." });
    }

    if (posts[0].user_id !== req.session.user.id) {
      return res.status(403).json({ message: "Můžeš mazat jen své příspěvky." });
    }

    await pool.execute("DELETE FROM posts WHERE id = ?", [postId]);
    res.json({ message: "Příspěvek byl smazán." });
  } catch (error) {
    console.error("Chyba mazání příspěvku:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.session.user.id;

    const [posts] = await pool.execute("SELECT id FROM posts WHERE id = ?", [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: "Příspěvek nebyl nalezen." });
    }

    const [likes] = await pool.execute(
      "SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?",
      [postId, userId]
    );

    if (likes.length > 0) {
      await pool.execute("DELETE FROM post_likes WHERE id = ?", [likes[0].id]);
      return res.json({ message: "Like byl odebrán." });
    }

    await pool.execute("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)", [
      postId,
      userId
    ]);

    return res.json({ message: "Like byl přidán." });
  } catch (error) {
    console.error("Chyba lajkování:", error);
    return res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ message: "Komentář nesmí být prázdný." });
    }

    const [posts] = await pool.execute("SELECT id FROM posts WHERE id = ?", [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: "Příspěvek nebyl nalezen." });
    }

    await pool.execute(
      "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
      [postId, req.session.user.id, content.trim()]
    );

    return res.status(201).json({ message: "Komentář byl přidán." });
  } catch (error) {
    console.error("Chyba přidání komentáře:", error);
    return res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.getUserPostsContext = async (userId, currentUserId) => {
  const ownPosts = await loadPostsBundle("WHERE posts.user_id = ?", [userId], currentUserId);

  const [relatedPostRows] = await pool.execute(
    `
      SELECT DISTINCT posts.id
      FROM posts
      LEFT JOIN comments ON comments.post_id = posts.id
      LEFT JOIN post_likes ON post_likes.post_id = posts.id
      WHERE posts.user_id <> ?
        AND (comments.user_id = ? OR post_likes.user_id = ?)
      ORDER BY posts.created_at DESC
    `,
    [userId, userId, userId]
  );

  const relatedPosts = relatedPostRows.length
    ? await loadPostsBundle(
        `WHERE posts.id IN (${relatedPostRows.map(() => "?").join(", ")})`,
        relatedPostRows.map((post) => post.id),
        currentUserId
      )
    : [];

  return { ownPosts, relatedPosts };
};
