const express = require("express");
const db = require("../config/db");
const requireRoles = require("../middleware/roles");

const router = express.Router();

router.post("/sessions", requireRoles("super_admin", "school_admin", "teacher"), async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const schoolId = req.tenant.schoolId;
    const { class_id, attendance_date, records } = req.body;
    if (!class_id || !attendance_date || !Array.isArray(records) || !records.length) {
      return res.status(400).json({ message: "class_id, attendance_date, records are required" });
    }

    await client.query("BEGIN");

    const sessionResult = await client.query(
      `INSERT INTO attendance_sessions (school_id, class_id, attendance_date, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [schoolId, class_id, attendance_date, req.user.user_id]
    );
    const session = sessionResult.rows[0];

    for (const row of records) {
      await client.query(
        `INSERT INTO attendance (school_id, attendance_session_id, student_id, status)
         VALUES ($1, $2, $3, $4)`,
        [schoolId, session.id, row.student_id, row.status]
      );
    }

    await client.query("COMMIT");
    return res.status(201).json(session);
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
});

router.get("/monthly-summary", requireRoles("super_admin", "school_admin", "teacher"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { month } = req.query;
    if (!month) {
      return res.status(400).json({ message: "month is required in YYYY-MM format" });
    }

    const result = await db.query(
      `SELECT a.student_id,
              SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_days,
              SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_days,
              SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_days
       FROM attendance a
       JOIN attendance_sessions s ON s.id = a.attendance_session_id AND s.school_id = a.school_id
       WHERE a.school_id = $1
         AND TO_CHAR(s.attendance_date, 'YYYY-MM') = $2
       GROUP BY a.student_id
       ORDER BY a.student_id`,
      [schoolId, month]
    );

    return res.json(result.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
