// Permite pasar roles válidos: checkRole('admin','empleado')
module.exports = (...roles) => (req, res, next) => {
  const u = req.user?.user || req.user;
  if (!u) return res.status(401).json({ message: 'No autenticado' });
  if (!roles.includes(u.rol)) {
    return res.status(403).json({ message: 'Acceso restringido' });
  }
  req.user = u; // aplanamos
  next();
};
