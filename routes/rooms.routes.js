const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const { getRooms, createRoom, updateRoom, deleteRoom } = require('../controllers/rooms.controller');

/**
 * @swagger
 * /rooms:
 *   get:
 *     summary: Obtener lista de habitaciones
 *     description: Obtiene todas las habitaciones disponibles
 *     tags: [Habitaciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de habitaciones obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   numero_habitacion:
 *                     type: integer
 *                   tipo:
 *                     type: string
 *                     enum: [individual, doble, suite]
 *                   precio_noche:
 *                     type: number
 *                   disponible:
 *                     type: boolean
 *       401:
 *         description: Token no proporcionado o inválido
 */
// ver habitaciones (con filtro por rol)
router.get('/', verifyToken, getRooms);

/**
 * @swagger
 * /rooms:
 *   post:
 *     summary: Crear nueva habitación
 *     description: Crea una nueva habitación (solo administradores)
 *     tags: [Habitaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [numero_habitacion, tipo, precio_noche]
 *             properties:
 *               numero_habitacion:
 *                 type: integer
 *                 example: 103
 *               tipo:
 *                 type: string
 *                 enum: [individual, doble, suite]
 *                 example: doble
 *               precio_noche:
 *                 type: number
 *                 example: 150.00
 *               disponible:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Habitación creada exitosamente
 *       403:
 *         description: Acceso denegado - Solo administradores
 */
// ABM solo admin
router.post('/', verifyToken, checkRole('admin'), createRoom);

/**
 * @swagger
 * /rooms/{id}:
 *   put:
 *     summary: Actualizar habitación
 *     description: Actualiza una habitación existente (solo administradores)
 *     tags: [Habitaciones]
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
 *               numero_habitacion:
 *                 type: integer
 *               tipo:
 *                 type: string
 *                 enum: [individual, doble, suite]
 *               precio_noche:
 *                 type: number
 *               disponible:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Habitación actualizada exitosamente
 *       404:
 *         description: Habitación no encontrada
 */
router.put('/:id', verifyToken, checkRole('admin'), updateRoom);

/**
 * @swagger
 * /rooms/{id}:
 *   delete:
 *     summary: Eliminar habitación
 *     description: Elimina una habitación (solo administradores)
 *     tags: [Habitaciones]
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
 *         description: Habitación eliminada exitosamente
 *       404:
 *         description: Habitación no encontrada
 */
router.delete('/:id', verifyToken, checkRole('admin'), deleteRoom);

module.exports = router;
