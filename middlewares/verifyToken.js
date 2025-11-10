// middlewares/verifyToken.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(403).json({ message: 'Token requerido' });

  const [scheme, token] = authHeader.split(' ');
  if (!/^Bearer$/i.test(scheme) || !token) {
    return res.status(401).json({ message: 'Formato inválido (use Bearer <token>)' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'secreto1234';
    const decoded = jwt.verify(token.trim(), secret);

    // decoded puede ser { user: {...}, iat, exp } o el user directamente
    req.auth = decoded;
    req.user = decoded?.user || decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

module.exports = verifyToken;
