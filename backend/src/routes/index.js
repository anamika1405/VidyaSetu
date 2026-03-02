const express = require("express");
const auth = require("../middleware/auth");
const tenantGuard = require("../middleware/tenantGuard");
const authRoutes = require("./authRoutes");
const schoolRoutes = require("./schoolRoutes");
const studentRoutes = require("./studentRoutes");
const feeRoutes = require("./feeRoutes");
const paymentRoutes = require("./paymentRoutes");
const attendanceRoutes = require("./attendanceRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/schools", schoolRoutes);
router.use(auth, tenantGuard);
router.use("/students", studentRoutes);
router.use("/fees", feeRoutes);
router.use("/payments", paymentRoutes);
router.use("/attendance", attendanceRoutes);

module.exports = router;
