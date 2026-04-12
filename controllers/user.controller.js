const pool = require("../db/db");
const { getUserPostsContext } = require("./post.controller");

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.execute(`
      SELECT
        users.id,
        users.username,
        users.first_name,
        users.last_name,
        users.age,
        users.gender,
        users.photo,
        COUNT(posts.id) AS post_count
      FROM users
      LEFT JOIN posts ON posts.user_id = users.id
      GROUP BY users.id
      ORDER BY users.last_name ASC, users.first_name ASC
    `);

    res.json(users);
  } catch (error) {
    console.error("Chyba načítání uživatelů:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.getUserDetail = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const [users] = await pool.execute(
      `
        SELECT
          users.id,
          users.username,
          users.first_name,
          users.last_name,
          users.age,
          users.gender,
          users.photo,
          COUNT(posts.id) AS post_count
        FROM users
        LEFT JOIN posts ON posts.user_id = users.id
        WHERE users.id = ?
        GROUP BY users.id
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "Uživatel nebyl nalezen." });
    }

    const postsContext = await getUserPostsContext(userId, req.session.user.id);

    res.json({
      user: users[0],
      own_posts: postsContext.ownPosts,
      related_posts: postsContext.relatedPosts
    });
  } catch (error) {
    console.error("Chyba detailu uživatele:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};
