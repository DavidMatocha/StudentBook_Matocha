const pool = require("../db/db");
const bcrypt = require("bcrypt");

exports.register = async (req, res) => {
  try {
    const { username, password, first_name, last_name, age, gender } = req.body;
    const trimmedUsername = username?.trim();
    const trimmedFirstName = first_name?.trim();
    const trimmedLastName = last_name?.trim();
    const photo = req.file ? `/uploads/users/${req.file.filename}` : null;

    if (
      !trimmedUsername ||
      !password ||
      !trimmedFirstName ||
      !trimmedLastName ||
      !age ||
      !gender
    ) {
      return res.status(400).json({ message: "Vyplň všechna pole." });
    }

    if (Number(age) < 13) {
      return res.status(400).json({ message: "Uživatel musí mít alespoň 13 let." });
    }

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE username = ?",
      [trimmedUsername]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: "Uživatelské jméno už existuje." });
    }

    const password_hash = await bcrypt.hash(password, 10);

    await pool.execute(
      `
        INSERT INTO users (
          username,
          password_hash,
          first_name,
          last_name,
          age,
          gender,
          photo
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        trimmedUsername,
        password_hash,
        trimmedFirstName,
        trimmedLastName,
        age,
        gender,
        photo
      ]
    );

    res.status(201).json({ message: "Registrace proběhla úspěšně." });
  } catch (error) {
    console.error("Chyba registrace:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Vyplň username a heslo." });
    }

    const [users] = await pool.execute("SELECT * FROM users WHERE username = ?", [
      username.trim()
    ]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Neplatné přihlašovací údaje." });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: "Neplatné přihlašovací údaje." });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      photo: user.photo
    };

    res.json({ message: "Přihlášení úspěšné.", user: req.session.user });
  } catch (error) {
    console.error("Chyba loginu:", error);
    res.status(500).json({ message: "Chyba serveru." });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Odhlášení úspěšné." });
  });
};

exports.me = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Nepřihlášený uživatel." });
  }

  return res.json({ user: req.session.user });
};
