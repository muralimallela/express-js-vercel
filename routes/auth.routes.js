const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { AppDataSource } = require("./../db/data-sources").default;
const User = require("../entities/User");
require("dotenv").config();

const router = express.Router();
const SALT_ROUNDS = 10;

// Register
router.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const userRepo = AppDataSource.getRepository("User");
    const user = userRepo.create({
      username,
      password: hashedPassword,
      role: role || "user",
    });

    await userRepo.save(user);

    res.status(201).json({ message: "User registered" });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT") {
      return res.status(400).json({ error: "Username already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const userRepo = AppDataSource.getRepository("User");
    const user = await userRepo.findOneBy({ username });

    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.AUTH_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
