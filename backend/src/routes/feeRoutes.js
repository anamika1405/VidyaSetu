const express = require("express");
const db = require("../config/db");
const requireRoles = require("../middleware/roles");

const router = express.Router();

router.post("/structures", requireRoles("super_admin", "school_admin", "accountant"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { class_id, fee_type, amount, frequency } = req.body;
    if (!class_id || !fee_type || !amount || !frequency) {
      return res.status(400).json({ message: "class_id, fee_type, amount, frequency are required" });
    }

    const result = await db.query(
      `INSERT INTO fee_structures (school_id, class_id, fee_type, amount, frequency)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [schoolId, class_id, fee_type, amount, frequency]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post("/assignments", requireRoles("super_admin", "school_admin", "accountant"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { student_id, fee_structure_id, due_date, amount_due } = req.body;
    if (!student_id || !fee_structure_id || !due_date || !amount_due) {
      return res.status(400).json({ message: "student_id, fee_structure_id, due_date, amount_due are required" });
    }

    const result = await db.query(
      `INSERT INTO fee_assignments (school_id, student_id, fee_structure_id, due_date, amount_due)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [schoolId, student_id, fee_structure_id, due_date, amount_due]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get("/due-report", requireRoles("super_admin", "school_admin", "accountant"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const result = await db.query(
      `SELECT fa.id, fa.student_id, fa.amount_due, fa.amount_paid, fa.due_date, fa.status,
              s.admission_no, s.first_name, s.last_name
       FROM fee_assignments fa
       JOIN students s ON s.id = fa.student_id AND s.school_id = fa.school_id
       WHERE fa.school_id = $1
         AND fa.status IN ('pending', 'partial')
       ORDER BY fa.due_date ASC`,
      [schoolId]
    );

    return res.json(result.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
