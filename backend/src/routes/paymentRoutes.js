const express = require("express");
const db = require("../config/db");
const requireRoles = require("../middleware/roles");

const router = express.Router();

router.post("/", requireRoles("super_admin", "school_admin", "accountant"), async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const schoolId = req.tenant.schoolId;
    const { student_id, amount, payment_date, mode, reference_no, items } = req.body;
    if (!student_id || !amount || !payment_date || !mode || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "student_id, amount, payment_date, mode, items are required" });
    }

    await client.query("BEGIN");

    const receiptNo = `R-${Date.now()}`;
    const paymentResult = await client.query(
      `INSERT INTO payments (school_id, student_id, amount, payment_date, mode, reference_no, receipt_no)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [schoolId, student_id, amount, payment_date, mode, reference_no || null, receiptNo]
    );
    const payment = paymentResult.rows[0];

    for (const item of items) {
      const { fee_assignment_id, amount_paid } = item;
      await client.query(
        `INSERT INTO payment_items (school_id, payment_id, fee_assignment_id, amount_paid)
         VALUES ($1, $2, $3, $4)`,
        [schoolId, payment.id, fee_assignment_id, amount_paid]
      );

      await client.query(
        `UPDATE fee_assignments
         SET amount_paid = amount_paid + $1,
             status = CASE
               WHEN amount_paid + $1 >= amount_due THEN 'paid'
               WHEN amount_paid + $1 > 0 THEN 'partial'
               ELSE status
             END
         WHERE id = $2 AND school_id = $3`,
        [amount_paid, fee_assignment_id, schoolId]
      );
    }

    await client.query(
      `INSERT INTO receipts (school_id, payment_id, receipt_no, generated_at)
       VALUES ($1, $2, $3, NOW())`,
      [schoolId, payment.id, payment.receipt_no]
    );

    await client.query("COMMIT");
    return res.status(201).json(payment);
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
});

router.get("/collection-report", requireRoles("super_admin", "school_admin", "accountant"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const result = await db.query(
      `SELECT p.id, p.amount, p.payment_date, p.mode, p.receipt_no,
              s.admission_no, s.first_name, s.last_name
       FROM payments p
       JOIN students s ON s.id = p.student_id AND s.school_id = p.school_id
       WHERE p.school_id = $1
       ORDER BY p.payment_date DESC`,
      [schoolId]
    );

    return res.json(result.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
