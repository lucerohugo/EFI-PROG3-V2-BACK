const { Habitacion } = require('../models');
const { Op } = require('sequelize');
const { formatPrice } = require('../utils/arg-validators');

// GET /rooms  (admin: todas; otros: solo disponibles; filtros opcionales)
const getRooms = async (req, res) => {
  try {
    const rol = req.user?.rol;
    const where = {};

    if (rol !== 'admin') where.disponible = true;

    const { tipo, disponible, precio_min, precio_max } = req.query;
    if (tipo) where.tipo = tipo;
    if (disponible === 'true') where.disponible = true;
    if (disponible === 'false') where.disponible = false;
    if (precio_min) where.precio_noche = { ...(where.precio_noche || {}), [Op.gte]: Number(precio_min) };
    if (precio_max) where.precio_noche = { ...(where.precio_noche || {}), [Op.lte]: Number(precio_max) };

    const rooms = await Habitacion.findAll({ where, order: [['numero_habitacion', 'ASC']] });
    
    // Agregar precio formateado a cada habitación
    const roomsWithFormattedPrice = rooms.map(room => ({
      ...room.toJSON(),
      precio_formateado: formatPrice(room.precio_noche)
    }));
    
    return res.json({ status: 200, data: roomsWithFormattedPrice });
  } catch (e) {
    return res.status(500).json({ status: 500, message: 'Error al obtener habitaciones', error: e.message });
  }
};

// POST /rooms  (solo admin)
const createRoom = async (req, res) => {
  try {
    const { numero_habitacion, tipo, precio_noche, disponible } = req.body;
    if (!numero_habitacion || !tipo || !precio_noche) {
      return res.status(400).json({ message: 'Faltan campos obligatorios' });
    }

    const exists = await Habitacion.findOne({ where: { numero_habitacion } });
    if (exists) return res.status(400).json({ message: 'El número de habitación ya existe' });

    const room = await Habitacion.create({ numero_habitacion, tipo, precio_noche, disponible });
    
    const roomWithFormattedPrice = {
      ...room.toJSON(),
      precio_formateado: formatPrice(room.precio_noche)
    };
    
    return res.status(201).json({ message: 'Habitación creada', data: roomWithFormattedPrice });
  } catch (e) {
    return res.status(500).json({ message: 'Error al crear habitación', error: e.message });
  }
};

// PUT /rooms/:id  (solo admin)
const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await Habitacion.findByPk(id);
    if (!room) return res.status(404).json({ message: 'Habitación no encontrada' });

    const { numero_habitacion, tipo, precio_noche, disponible } = req.body;

    if (numero_habitacion && numero_habitacion !== room.numero_habitacion) {
      const exists = await Habitacion.findOne({ where: { numero_habitacion } });
      if (exists) return res.status(400).json({ message: 'El número de habitación ya existe' });
    }

    room.numero_habitacion = numero_habitacion ?? room.numero_habitacion;
    room.tipo = tipo ?? room.tipo;
    room.precio_noche = (precio_noche ?? room.precio_noche);
    room.disponible = (typeof disponible === 'boolean') ? disponible : room.disponible;

    await room.save();
    
    const roomWithFormattedPrice = {
      ...room.toJSON(),
      precio_formateado: formatPrice(room.precio_noche)
    };
    
    return res.json({ message: 'Habitación actualizada', data: roomWithFormattedPrice });
  } catch (e) {
    return res.status(500).json({ message: 'Error al actualizar habitación', error: e.message });
  }
};

// DELETE /rooms/:id  (solo admin)
const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await Habitacion.findByPk(id);
    if (!room) return res.status(404).json({ message: 'Habitación no encontrada' });

    await room.destroy();
    return res.json({ message: 'Habitación eliminada' });
  } catch (e) {
    return res.status(500).json({ message: 'Error al eliminar habitación', error: e.message });
  }
};

module.exports = { getRooms, createRoom, updateRoom, deleteRoom };
