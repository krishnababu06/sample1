const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

const users = {};

app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: "secretkey",
  resave: false,
  saveUninitialized: true
}));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views/login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "views/register.html"));
});

app.post("/register", (req, res) => {
  users[req.body.username] = req.body.password;
  res.redirect("/");
});

app.post("/login", (req, res) => {
  if (users[req.body.username] === req.body.password) {
    req.session.user = req.body.username;
    req.session.lastActivity = Date.now();
    res.redirect("/activity");
  } else {
    res.send("Invalid Login");
  }
});

app.get("/activity", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/");
  }

  const now = Date.now();
  const timeout = 1 * 1000; // 🔴 1 second

  if (now - req.session.lastActivity > timeout) {
    req.session.destroy();
    return res.send(`
      <html>
        <body style="text-align:center;margin-top:100px;">
          <h1 style="color:red;">PAGE EXPIRED</h1>
          <p>Session expired due to inactivity (1 second)</p>
          <a href="/">Login Again</a>
        </body>
      </html>
    `);
  }

  req.session.lastActivity = now;
  res.sendFile(path.join(__dirname, "views/activity.html"));
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.send("Logged out successfully");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});