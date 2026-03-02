function tenantGuard(req, res, next) {
  if (!req.user || !req.user.school_id) {
    return res.status(403).json({ message: "Missing tenant scope" });
  }

  req.tenant = { schoolId: req.user.school_id };
  return next();
}

module.exports = tenantGuard;
