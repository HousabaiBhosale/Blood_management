// ============================================================
// ROLE MIDDLEWARE
// Restricts access to routes based on user role
// Usage: authorize('admin', 'hospital')
// ============================================================
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

module.exports = { authorize };
