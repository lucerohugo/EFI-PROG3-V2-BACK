// Controllers de Clientes (ahora usando modelo Usuario unificado)

// MODELOS
const { Usuario } = require('../models');

// VALIDADORES AR
const {
  normalizeDNI, isValidDNI,
  normalizeCellAR, isValidCellAR
} = require('../utils/arg-validators');

// =======================
// Listar todos los clientes
// =======================
const getClients = async (_req, res) => {
  try {
    const data = await Usuario.findAll({ 
      where: { rol: 'cliente' },
      attributes: ['id', 'nombre', 'email', 'documento_identidad', 'telefono', 'edad', 'rol', 'is_active', 'createdAt', 'updatedAt']
    });
    return res.json({ status: 200, data });
  } catch (e) {
    console.error('getClients', e);
    return res.status(500).json({ status: 500, message: 'Error al obtener clientes' });
  }
};

// ==================
// Obtener por ID
// ==================
const getClientById = async (req, res) => {
  try {
    const { id } = req.params;
    const cli = await Usuario.findOne({ 
      where: { id, rol: 'cliente' },
      attributes: ['id', 'nombre', 'email', 'documento_identidad', 'telefono', 'edad', 'rol', 'is_active']
    });
    if (!cli) return res.status(404).json({ status: 404, message: 'Cliente no encontrado' });
    return res.json({ status: 200, data: cli });
  } catch (e) {
    console.error('getClientById', e);
    return res.status(500).json({ status: 500, message: 'Error al obtener cliente' });
  }
};

// ==================
// Crear cliente
// ==================
const createClient = async (req, res) => {
  try {
    let { nombre, email, documento_identidad, telefono, edad, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ message: 'Nombre, email y password son obligatorios' });
    }

    // Verificar que email sea único
    const emailExiste = await Usuario.findOne({ where: { email } });
    if (emailExiste) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }

    const dni = normalizeDNI(documento_identidad);
    if (!isValidDNI(dni)) {
      return res.status(400).json({ message: 'DNI inválido (usar 7 u 8 dígitos)' });
    }

    let tel = telefono ? normalizeCellAR(telefono) : null;
    if (tel && !isValidCellAR(tel)) {
      return res.status(400).json({ message: 'Teléfono inválido' });
    }

    // Hash password
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevo = await Usuario.create({
      nombre,
      email,
      documento_identidad: dni,
      telefono: tel,
      edad: edad || null,
      password: hashedPassword,
      rol: 'cliente',
      is_active: true
    });

    // No devolver la password
    const { password: _, ...clienteData } = nuevo.toJSON();
    
    return res.status(201).json({ message: 'Cliente creado', data: clienteData });
  } catch (e) {
    console.error('createClient', e);
    return res.status(500).json({ message: 'Error al crear cliente' });
  }
};

// ==================
// Actualizar cliente
// ==================
const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    let { nombre, email, documento_identidad, telefono, edad } = req.body;

    const cli = await Usuario.findOne({ where: { id, rol: 'cliente' } });
    if (!cli) return res.status(404).json({ message: 'Cliente no encontrado' });

    // Validar email único si se está cambiando
    if (email && email !== cli.email) {
      const emailExiste = await Usuario.findOne({ where: { email } });
      if (emailExiste) {
        return res.status(409).json({ message: 'El email ya está registrado' });
      }
      cli.email = email;
    }

    if (typeof nombre !== 'undefined') cli.nombre = nombre;
    if (typeof edad !== 'undefined') cli.edad = edad;

    if (typeof documento_identidad !== 'undefined') {
      const dni = normalizeDNI(documento_identidad);
      if (!isValidDNI(dni)) {
        return res.status(400).json({ message: 'DNI inválido (usar 7 u 8 dígitos)' });
      }
      cli.documento_identidad = dni;
    }

    if (typeof telefono !== 'undefined') {
      const tel = telefono ? normalizeCellAR(telefono) : null;
      if (tel && !isValidCellAR(tel)) {
        return res.status(400).json({ message: 'Teléfono inválido' });
      }
      cli.telefono = tel;
    }

    await cli.save();
    
    // No devolver la password
    const { password: _, ...clienteData } = cli.toJSON();
    return res.json({ message: 'Cliente actualizado', data: clienteData });
  } catch (e) {
    console.error('updateClient', e);
    return res.status(500).json({ message: 'Error al actualizar cliente' });
  }
};

// ==================
// Eliminar cliente
// ==================
const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const cli = await Usuario.findOne({ where: { id, rol: 'cliente' } });
    if (!cli) return res.status(404).json({ message: 'Cliente no encontrado' });

    // Eliminar con cascada (reservas asociadas)
    const { sequelize } = require('../models');
    const { Reserva } = require('../models');
    const transaction = await sequelize.transaction();

    try {
      // Eliminar reservas del cliente
      await Reserva.destroy({ where: { id_cliente: id }, transaction });
      
      // Eliminar el usuario/cliente
      await cli.destroy({ transaction });
      
      await transaction.commit();
      return res.json({ message: 'Cliente eliminado' });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (e) {
    console.error('deleteClient', e);
    return res.status(500).json({ message: 'Error al eliminar cliente' });
  }
};

// ==================
// Actualizar rol de usuario
// ==================
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol } = req.body;

    // Validar rol
    const rolesValidos = ['admin', 'empleado', 'cliente'];
    if (!rol || !rolesValidos.includes(rol)) {
      return res.status(400).json({ message: 'Rol inválido. Debe ser: admin, empleado o cliente' });
    }

    // Buscar usuario
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Actualizar rol
    usuario.rol = rol;
    await usuario.save();

    const { password: _, ...userData } = usuario.toJSON();
    return res.json({ message: 'Rol actualizado exitosamente', data: userData });
  } catch (e) {
    console.error('updateUserRole', e);
    return res.status(500).json({ message: 'Error al actualizar rol' });
  }
};

// ==================
// Obtener TODOS los usuarios (para gestión de roles)
// ==================
const getAllUsers = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: ['id', 'nombre', 'email', 'rol', 'is_active', 'documento_identidad', 'telefono'],
      order: [['id', 'DESC']]
    });

    return res.json({ data: usuarios });
  } catch (e) {
    console.error('getAllUsers', e);
    return res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

module.exports = {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  updateUserRole,
  getAllUsers,
};
