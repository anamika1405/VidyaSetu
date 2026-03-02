const express = require("express");
const db = require("../config/db");
const requireRoles = require("../middleware/roles");

const router = express.Router();

router.post("/", requireRoles("super_admin", "school_admin"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { admission_no, first_name, last_name, date_of_birth, gender } = req.body;
    if (!admission_no || !first_name) {
      return res.status(400).json({ message: "admission_no and first_name are required" });
    }

    const result = await db.query(
      `INSERT INTO students (school_id, admission_no, first_name, last_name, date_of_birth, gender)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [schoolId, admission_no, first_name, last_name || null, date_of_birth || null, gender || null]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const q = req.query.q || "";
    const result = await db.query(
      `SELECT id, admission_no, first_name, last_name, gender, created_at
       FROM students
       WHERE school_id = $1
         AND (
           admission_no ILIKE '%' || $2 || '%'
           OR first_name ILIKE '%' || $2 || '%'
           OR last_name ILIKE '%' || $2 || '%'
         )
       ORDER BY created_at DESC`,
      [schoolId, q]
    );
    return res.json(result.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
