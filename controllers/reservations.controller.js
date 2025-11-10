const { Op } = require('sequelize');
const { Reserva, Habitacion, Usuario } = require('../models');
const { formatPrice } = require('../utils/arg-validators');

// ================================
// Helpers
// ================================
function calcNoches(fecha_inicio, fecha_fin) {
  // Crear fechas locales para cálculo correcto
  const ini = new Date(fecha_inicio + 'T00:00:00');
  const fin = new Date(fecha_fin + 'T00:00:00');
  
  // Calcular diferencia en días
  const diffTime = fin.getTime() - ini.getTime();
  const noches = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return noches > 0 ? noches : 0;
}

// ================================
// GET /reservations  (admin/empleado)  ?q=&estado=
// ================================
exports.listReservations = async (req, res) => {
  try {
    const { q } = req.query;
    const estadoRaw = req.query.estado;
    const estadoParam = estadoRaw ? String(estadoRaw).toLowerCase() : '';

    const where = {};
    // Acepta 'confirmada' | 'cancelada' — ignora 'todos'
    if (estadoParam && estadoParam !== 'todos') {
      where.estado = estadoParam;
    }

    const include = [
      { model: Habitacion, as: 'habitacion', attributes: ['id','numero_habitacion','tipo','precio_noche'] },
      { model: Usuario, as: 'usuario', attributes: ['id','nombre','email','documento_identidad','telefono'] }
    ];

    if (q && q.trim()) {
      const like = `%${q}%`;
      const qNum = q.replace(/\D/g, '');
      where[Op.or] = [
        qNum ? { '$habitacion.numero_habitacion$': { [Op.like]: `%${qNum}%` } } : null,
        { '$habitacion.tipo$': { [Op.like]: like } },
        { '$usuario.nombre$': { [Op.like]: like } },
        { '$usuario.email$': { [Op.like]: like } },
        qNum ? { '$usuario.documento_identidad$': { [Op.like]: `%${qNum}%` } } : null,
      ].filter(Boolean);
    }

    const rows = await Reserva.findAll({
      where,
      include,
      order: [['createdAt','DESC']],
    });

    // Agregar precios formateados a cada reserva
    const rowsWithFormattedPrices = rows.map(reserva => {
      const reservaJson = reserva.toJSON();
      return {
        ...reservaJson,
        total_formateado: formatPrice(reservaJson.total),
        habitacion: reservaJson.habitacion ? {
          ...reservaJson.habitacion,
          precio_formateado: formatPrice(reservaJson.habitacion.precio_noche)
        } : null
      };
    });

    return res.json({ status: 200, data: rowsWithFormattedPrices });
  } catch (e) {
    console.error('listReservations', e);
    return res.status(500).json({ message: 'Error al listar reservas' });
  }
};


// ================================
// POST /reservations  (cliente crea)
// body: { id_habitacion, fecha_inicio, fecha_fin }
// ================================
exports.createReservation = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const { id_habitacion, fecha_inicio, fecha_fin } = req.body;

    if (!id_habitacion || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({ message: 'Faltan datos de reserva' });
    }

    // Validar formato de fechas
    const fechaInicioObj = new Date(fecha_inicio + 'T00:00:00');
    const fechaFinObj = new Date(fecha_fin + 'T00:00:00');
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    // Validar que las fechas sean válidas
    if (isNaN(fechaInicioObj.getTime()) || isNaN(fechaFinObj.getTime())) {
      return res.status(400).json({ message: 'Formato de fechas inválido' });
    }

    // Validar que la fecha de inicio no sea en el pasado
    if (fechaInicioObj < hoy) {
      return res.status(400).json({ message: 'No se pueden hacer reservas en fechas pasadas' });
    }

    // Validar que la fecha de fin sea posterior a la de inicio
    if (fechaFinObj <= fechaInicioObj) {
      return res.status(400).json({ message: 'La fecha de salida debe ser posterior a la fecha de entrada' });
    }

    const hab = await Habitacion.findByPk(id_habitacion);
    if (!hab) return res.status(404).json({ message: 'Habitación no encontrada' });

    const noches = calcNoches(fecha_inicio, fecha_fin);
    if (!noches || noches > 365) {
      return res.status(400).json({ message: 'Duración de estadía inválida (máximo 365 días)' });
    }

    const total = Number(hab.precio_noche) * noches;

    const nueva = await Reserva.create({
      id_habitacion: hab.id,
      id_cliente: u.id,
      fecha_inicio,
      fecha_fin,
      total,
      estado: 'confirmada',
    });

    const creada = await Reserva.findByPk(nueva.id, {
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Usuario, as: 'usuario' }
      ]
    });

    // Agregar precios formateados
    const creadaJson = creada.toJSON();
    const creadaWithFormattedPrices = {
      ...creadaJson,
      total_formateado: formatPrice(creadaJson.total),
      habitacion: creadaJson.habitacion ? {
        ...creadaJson.habitacion,
        precio_formateado: formatPrice(creadaJson.habitacion.precio_noche)
      } : null
    };

    return res.status(201).json({ message: 'Reserva creada', data: creadaWithFormattedPrices });
  } catch (e) {
    console.error('Error en createReservation:', e.message);
    return res.status(500).json({ message: 'Error al crear reserva' });
  }
};

// ========================================
// GET /reservations/:id_usuario  (cliente ve las suyas / admin-emp cualquiera)
// ========================================
exports.getReservationsByUser = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const isSelf = Number(id_usuario) === Number(u.id);
    const isStaff = u.rol === 'admin' || u.rol === 'empleado';
    if (!isSelf && !isStaff) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const rows = await Reserva.findAll({
      where: { id_cliente: id_usuario }, // Ahora id_cliente es directamente el id del usuario
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Usuario, as: 'usuario' }
      ],
      order: [['createdAt','DESC']],
    });

    return res.json({ status: 200, data: rows });
  } catch (e) {
    console.error('getReservationsByUser', e);
    return res.status(500).json({ message: 'Error al obtener reservas' });
  }
};

// ========================================
// PUT /reservations/:id   (admin/empleado)
// body: { estado: 'confirmada' | 'cancelada' }
// ========================================
exports.updateReservationStatus = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u || (u.rol !== 'admin' && u.rol !== 'empleado')) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const { id } = req.params;
    const { estado } = req.body;
    if (!['confirmada','cancelada'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const r = await Reserva.findByPk(id, {
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Usuario, as: 'usuario' }
      ],
    });
    if (!r) return res.status(404).json({ message: 'Reserva no encontrada' });

    r.estado = estado;
    await r.save();

    return res.json({ message: 'Reserva actualizada', data: r });
  } catch (e) {
    console.error('updateReservationStatus', e);
    return res.status(500).json({ message: 'Error al actualizar reserva' });
  }
};

// ========================================
// DELETE /reservations/:id  (cliente suya / admin-emp cualquiera) -> cancelación
// ========================================
exports.cancelReservation = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const { id } = req.params;
    const r = await Reserva.findByPk(id, {
      include: [{ model: Usuario, as: 'usuario' }]
    });
    if (!r) return res.status(404).json({ message: 'Reserva no encontrada' });

    const isOwner = Number(r.id_cliente) === Number(u.id); // Ahora id_cliente es directamente el id del usuario
    const isStaff = u.rol === 'admin' || u.rol === 'empleado';
    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    r.estado = 'cancelada';
    await r.save();

    return res.json({ message: 'Reserva cancelada', data: { id: r.id, estado: r.estado } });
  } catch (e) {
    console.error('cancelReservation', e);
    return res.status(500).json({ message: 'Error al cancelar reserva' });
  }
};
