const express = require('express');
const router = express.Router();

const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');

const {
  listReservations,           // GET /
  createReservation,          // POST /
  getReservationsByUser,      // GET /:id_usuario
  updateReservationStatus,    // PUT /:id
  cancelReservation,          // DELETE /:id
} = require('../controllers/reservations.controller');

/**
 * @swagger
 * /reservations:
 *   get:
 *     summary: Listar todas las reservas
 *     description: Obtiene todas las reservas (solo admin/empleado)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Filtro de búsqueda
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [confirmada, cancelada]
 *         description: Filtrar por estado
 *     responses:
 *       200:
 *         description: Lista de reservas obtenida exitosamente
 *       403:
 *         description: Acceso denegado
 */
// 🔎 Listar todas (admin/empleado) con filtros ?q=&estado=
router.get('/', verifyToken, checkRole('admin','empleado'), listReservations);

/**
 * @swagger
 * /reservations:
 *   post:
 *     summary: Crear nueva reserva
 *     description: Crea una nueva reserva (cliente autenticado)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id_habitacion, fecha_inicio, fecha_fin]
 *             properties:
 *               id_habitacion:
 *                 type: integer
 *                 example: 1
 *               fecha_inicio:
 *                 type: string
 *                 format: date
 *                 example: "2025-12-01"
 *               fecha_fin:
 *                 type: string
 *                 format: date
 *                 example: "2025-12-05"
 *     responses:
 *       201:
 *         description: Reserva creada exitosamente
 *       400:
 *         description: Datos inválidos o habitación no disponible
 */
// Crear (cliente autenticado)
router.post('/', verifyToken, createReservation);

/**
 * @swagger
 * /reservations/{id_usuario}:
 *   get:
 *     summary: Obtener reservas por usuario
 *     description: Obtiene las reservas de un usuario específico
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id_usuario
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Reservas del usuario obtenidas exitosamente
 *       403:
 *         description: Acceso denegado
 */
// Ver por usuario (cliente ve las suyas; admin/empleado cualquiera)
router.get('/:id_usuario', verifyToken, getReservationsByUser);

/**
 * @swagger
 * /reservations/{id}:
 *   put:
 *     summary: Actualizar estado de reserva
 *     description: Actualiza el estado de una reserva (admin/empleado)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [confirmada, cancelada]
 *     responses:
 *       200:
 *         description: Reserva actualizada exitosamente
 *       404:
 *         description: Reserva no encontrada
 */
// Actualizar estado (admin/empleado)
router.put('/:id', verifyToken, checkRole('admin','empleado'), updateReservationStatus);

/**
 * @swagger
 * /reservations/{id}:
 *   delete:
 *     summary: Cancelar reserva
 *     description: Cancela una reserva (cliente propietario o admin/empleado)
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reserva cancelada exitosamente
 *       404:
 *         description: Reserva no encontrada
 */
// Cancelar (cliente propietario o admin/empleado)
router.delete('/:id', verifyToken, cancelReservation);

module.exports = router;
