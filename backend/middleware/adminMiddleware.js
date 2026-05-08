const verifyToken = require('./authMiddleware');

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
  });
};

module.exports = verifyAdmin;
