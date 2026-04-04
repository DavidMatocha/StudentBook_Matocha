const express = require("express");
const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
  res.send("StudentBook server běží");
});

app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT}`);
});