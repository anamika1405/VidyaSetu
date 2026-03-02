const express = require("express");
const db = require("../config/db");
const auth = require("../middleware/auth");
const tenantGuard = require("../middleware/tenantGuard");
const requireRoles = require("../middleware/roles");

const router = express.Router();

router.post("/onboard", async (req, res, next) => {
  try {
    const { name, address, phone, email, logo_url, subscription_plan } = req.body;
    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const result = await db.query(
      `INSERT INTO schools (name, address, phone, email, logo_url, subscription_plan)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, address || null, phone || null, email || null, logo_url || null, subscription_plan || "starter"]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.use(auth, tenantGuard);

router.post("/academic-years", requireRoles("super_admin", "school_admin"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { name, start_date, end_date, is_current = false } = req.body;
    if (!name || !start_date || !end_date) {
      return res.status(400).json({ message: "name, start_date, end_date are required" });
    }

    const result = await db.query(
      `INSERT INTO academic_years (school_id, name, start_date, end_date, is_current)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [schoolId, name, start_date, end_date, is_current]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post("/classes", requireRoles("super_admin", "school_admin"), async (req, res, next) => {
  try {
    const schoolId = req.tenant.schoolId;
    const { academic_year_id, name, section } = req.body;
    if (!name || !section) {
      return res.status(400).json({ message: "name and section are required" });
    }

    const result = await db.query(
      `INSERT INTO classes (school_id, academic_year_id, name, section)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [schoolId, academic_year_id || null, name, section]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
