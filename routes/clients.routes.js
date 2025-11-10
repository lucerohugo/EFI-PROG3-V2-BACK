const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  updateUserRole,
  getAllUsers,
} = require('../controllers/clients.controller');

/**
 * @swagger
 * /clients:
 *   get:
 *     summary: Obtener lista de clientes
 *     description: Obtiene todos los clientes registrados (usuarios con rol cliente)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de clientes obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Usuario'
 *       403:
 *         description: Acceso denegado - Solo admin/empleado
 *       401:
 *         description: Token no válido
 */
// admin y empleado pueden ver/crear/editar
router.get('/', verifyToken, checkRole('admin', 'empleado'), getClients);

/**
 * @swagger
 * /clients/all-users:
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
router.get('/all-users', verifyToken, checkRole('admin'), getAllUsers);

/**
 * @swagger
 * /clients:
 *   post:
 *     summary: Crear nuevo cliente
 *     description: Crea un nuevo cliente en el sistema (solo admin/empleado)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, password, documento_identidad]
 *             properties:
 *               nombre:
 *                 type: string
 *                 description: Nombre completo del cliente
 *                 example: "Juan Pérez"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Correo electrónico del cliente
 *                 example: "juan@hotel.com"
 *               password:
 *                 type: string
 *                 description: Contraseña del cliente
 *                 example: "password123"
 *               documento_identidad:
 *                 type: string
 *                 description: DNI del cliente (7 u 8 dígitos)
 *                 example: "12345678"
 *               telefono:
 *                 type: string
 *                 description: Teléfono del cliente (opcional)
 *                 example: "+54 9 11 1234-5678"
 *               edad:
 *                 type: integer
 *                 description: Edad del cliente (opcional)
 *                 example: 30
 *     responses:
 *       201:
 *         description: Cliente creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Cliente creado"
 *                 data:
 *                   type: object
 *       400:
 *         description: DNI o teléfono inválido
 *       409:
 *         description: El usuario ya tiene ficha de cliente
 *       403:
 *         description: Acceso denegado
 */
router.post('/', verifyToken, checkRole('admin', 'empleado'), createClient);

/**
 * @swagger
 * /clients/{id}:
 *   put:
 *     summary: Actualizar cliente
 *     description: Actualiza los datos de un cliente existente (solo admin/empleado)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               documento_identidad:
 *                 type: string
 *                 description: DNI del cliente (7 u 8 dígitos)
 *                 example: "87654321"
 *               telefono:
 *                 type: string
 *                 description: Teléfono del cliente
 *                 example: "+54 9 11 8765-4321"
 *     responses:
 *       200:
 *         description: Cliente actualizado exitosamente
 *       400:
 *         description: DNI o teléfono inválido
 *       404:
 *         description: Cliente no encontrado
 *       403:
 *         description: Acceso denegado
 */
router.put('/:id', verifyToken, checkRole('admin', 'empleado'), updateClient);

/**
 * @swagger
 * /clients/{id}:
 *   delete:
 *     summary: Eliminar cliente
 *     description: Elimina un cliente del sistema (solo admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente
 *     responses:
 *       200:
 *         description: Cliente eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Cliente eliminado"
 *       404:
 *         description: Cliente no encontrado
 *       403:
 *         description: Acceso denegado - Solo admin
 */
// solo admin elimina
router.delete('/:id', verifyToken, checkRole('admin'), deleteClient);

/**
 * @swagger
 * /clients/{id}/rol:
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
