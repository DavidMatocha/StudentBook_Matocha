exports.isAuthenticated = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Nepřihlášený uživatel." });
  }

  next();
};

exports.requireAuthPage = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  next();
};

exports.requireGuestPage = (req, res, next) => {
  if (req.session.user) {
    return res.redirect("/wall");
  }

  next();
};
