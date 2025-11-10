const express = require('express')
const router = express.Router()
const { register, login, updateProfile } = require('../controllers/auth.controller')
const verifyToken = require('../middlewares/verifyToken')

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     description: Autentica un usuario y devuelve un token JWT
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           examples:
 *             admin:
 *               summary: Admin Login
 *               value:
 *                 email: admin@hotel.com
 *                 password: admin123
 *             cliente:
 *               summary: Cliente Login
 *               value:
 *                 email: hugo@hotel.com
 *                 password: hugo123
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Inicio de sesion exitoso
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Usuario no encontrado
 *       403:
 *         description: Contraseña incorrecta
 */
router.post('/login', login)

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registrar nuevo usuario
 *     description: Crea un nuevo usuario en el sistema
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *       400:
 *         description: El usuario ya existe
 *       500:
 *         description: Error interno del servidor
 */
router.post('/register', register)

/**
 * @swagger
 * /auth/profile/{id}:
 *   put:
 *     summary: Actualizar perfil de usuario
 *     description: Permite al usuario actualizar sus datos de perfil
 *     tags: [Autenticación]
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
 *                 example: Juan Pérez
 *               email:
 *                 type: string
 *                 example: juan@email.com
 *               edad:
 *                 type: integer
 *                 example: 30
 *               documento_identidad:
 *                 type: string
 *                 example: 12345678
 *               telefono:
 *                 type: string
 *                 example: 351-123-4567
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente
 *       400:
 *         description: Email o DNI ya en uso
 *       404:
 *         description: Usuario no encontrado
 *       401:
 *         description: Token no válido
 */
router.put('/profile/:id', verifyToken, updateProfile)

module.exports = router