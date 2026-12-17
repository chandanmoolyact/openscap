const cds = require('@sap/cds');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-key';

module.exports = (req, res, next) => {
  // Allow public access to AuthService
  if (req.path.startsWith('/odata/v4/catalog')) return next();

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = new cds.User({
        id: decoded.username,
        roles: decoded.roles
      });
    } catch (err) {
      return res.status(401).send('Invalid or expired token');
    }
  }
  next();
};
