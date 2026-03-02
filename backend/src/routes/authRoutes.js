const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const { school_id, name, email, password, role = "school_admin" } = req.body;
    if (!school_id || !name || !email || !password) {
      return res.status(400).json({ message: "school_id, name, email, password are required" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO users (school_id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, school_id, name, email, role, is_active`,
      [school_id, name, email, passwordHash, role]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { school_id, email, password } = req.body;
    if (!school_id || !email || !password) {
      return res.status(400).json({ message: "school_id, email and password are required" });
    }

    const result = await db.query(
      `SELECT id, school_id, name, email, password_hash, role, is_active
       FROM users
       WHERE school_id = $1 AND email = $2`,
      [school_id, email]
    );

    if (!result.rows.length) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = result.rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: "User is disabled" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { user_id: user.id, school_id: user.school_id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        school_id: user.school_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
