const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const {
  updateUserRole,
  getAllUsers,
  updateClient,
  deleteClient,
} = require('../controllers/clients.controller');

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener todos los usuarios (para gestión de roles - solo admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de todos los usuarios obtenida exitosamente
 *       401:
 *         description: Token no válido
 *       403:
 *         description: Acceso denegado - Solo admin
 */
router.get('/', verifyToken, checkRole('admin'), getAllUsers);

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Actualizar usuario
 *     description: Actualiza los datos de un usuario existente (solo admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 description: Nombre completo del usuario
 *                 example: "Juan Pérez"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del usuario
 *                 example: "juan@hotel.com"
 *               documento_identidad:
 *                 type: string
 *                 description: DNI del usuario (7 u 8 dígitos)
 *                 example: "87654321"
 *               telefono:
 *                 type: string
 *                 description: Teléfono del usuario
 *                 example: "+54 9 11 8765-4321"
 *               edad:
 *                 type: integer
 *                 description: Edad del usuario
 *                 example: 30
 *     responses:
 *       200:
 *         description: Usuario actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Usuario no encontrado
 *       403:
 *         description: Acceso denegado
 */
router.put('/:id', verifyToken, checkRole('admin'), updateClient);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Eliminar usuario
 *     description: Elimina un usuario del sistema (solo admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Usuario eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Usuario eliminado"
 *       404:
 *         description: Usuario no encontrado
 *       403:
 *         description: Acceso denegado - Solo admin
 */
router.delete('/:id', verifyToken, checkRole('admin'), deleteClient);

/**
 * @swagger
 * /users/{id}/rol:
 *   put:
 *     summary: Actualizar rol de usuario (solo admin)
 *     tags: [Usuarios]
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
 *               rol:
 *                 type: string
 *                 enum: [admin, empleado, cliente]
 *     responses:
 *       200:
 *         description: Rol actualizado exitosamente
 *       400:
 *         description: Rol inválido
 *       404:
 *         description: Usuario no encontrado
 *       403:
 *         description: Acceso denegado - Solo admin
 */
router.put('/:id/rol', verifyToken, checkRole('admin'), updateUserRole);

module.exports = router;
