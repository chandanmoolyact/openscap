import cds from '@sap/cds';
import crypto from 'node:crypto';

export default function basicAuth(req, res, next) {
  const expectedUser = process.env.APP_USER || 'admin';
  const expectedPass = process.env.APP_PASS || 'admin123';

  const header = req.headers.authorization || '';
  if (header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const [user = '', ...rest] = decoded.split(':');
    const pass = rest.join(':');

    const userMatch =
      user.length === expectedUser.length &&
      crypto.timingSafeEqual(Buffer.from(user), Buffer.from(expectedUser));
    const passMatch =
      pass.length === expectedPass.length &&
      crypto.timingSafeEqual(Buffer.from(pass), Buffer.from(expectedPass));

    if (userMatch && passMatch) {
      req.user = new cds.User({ id: user, roles: ['admin', 'authenticated-user'] });
      return next();
    }
  }

  // Triggers the browser's built-in username/password popup
  res.setHeader('WWW-Authenticate', 'Basic realm="CAP App"');
  return res.status(401).send('Authentication required');
}