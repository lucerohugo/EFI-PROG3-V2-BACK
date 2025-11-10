const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Usuario } = require('../models');
const { sendEMail } = require('../utils/nodemailer'); // lo dejamos para más adelante

const register = async (req, res) => {
    const { nombre, email, edad, password, documento_identidad, telefono, rol } = req.body;

    try {
        const userExist = await Usuario.findOne({ where: { email } });
        if (userExist) return res.status(400).json({ message: 'El usuario ya existe' });

        // Validar que el DNI no esté ya registrado (si se proporciona)
        if (documento_identidad) {
            const dniExist = await Usuario.findOne({ where: { documento_identidad } });
            if (dniExist) return res.status(400).json({ message: 'El DNI ya está registrado' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await Usuario.create({
            nombre,
            email,
            edad,
            password: hashedPassword,
            documento_identidad,
            telefono,
            rol: rol || 'cliente'
        });

        return res.status(201).json({ message: 'Usuario registrado exitosamente', data: newUser });
    } catch (error) {
        return res.status(500).json({ status: 500, message: 'Error al crear el usuario', error: error.message });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userExist = await Usuario.findOne({ where: { email } });
        if (!userExist) return res.status(400).json({ message: 'Usuario no encontrado' });

        const validPassword = await bcrypt.compare(password, userExist.password);
        if (!validPassword) return res.status(403).json({ message: 'Contraseña incorrecta' });

        const user = {
            id: userExist.id,
            nombre: userExist.nombre,
            email: userExist.email,
            edad: userExist.edad,
            documento_identidad: userExist.documento_identidad,
            telefono: userExist.telefono,
            rol: userExist.rol
        };

        const secret = process.env.JWT_SECRET || 'secreto1234';
        const token = jwt.sign({ user }, secret, { expiresIn: '1h' });

        return res.json({ message: 'Inicio de sesion exitoso', token });
    } catch (error) {
        return res.status(500).json({ status: 500, message: 'Error al loguear el usuario', error: error.message });
    }
};

// Para forgot/reset, dejamos el flujo básico (integraremos SendGrid luego)
const resetTokens = new Map();

const resetEmailTemplate = ({ nombre, resetUrl }) => {
    return `
        <div style="max-width: 520px; margin:0; padding: 20px;">
            <h2>Recupera tu contraseña</h2>
            <p>Hola ${nombre || ''}, recibimos tu solicitud para restablecer la contraseña.</p>
            <p>Hace click en el boton para continuar.</p>
            <p>
                <a href=${resetUrl}>Cambiar contraseña</a>
            </p>
            <p>Si no fuiste vos, podes ignorar el mensaje</p>
        </div>
    `;
};

const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await Usuario.findOne({ where: { email } });
        if (!user) return res.status(400).json({ message: 'El usuario no existe' });

        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = Date.now() + 15 * 60 * 1000;

        resetTokens.set(user.id, { tokenHash, expiresAt });

        const resetUrl = `${process.env.FRONT_URL || 'http://localhost:5173'}/recuperar-contraseña?token=${rawToken}&id=${user.id}`;
        const html = resetEmailTemplate({ nombre: user.nombre, resetUrl });

        // Envío de email pendiente de configurar

        return res.json({ message: 'Email de recuperación enviado (simulado en consola)' });
    } catch (error) {
        return res.status(500).json({ message: 'Error al enviar el mail', error: error.message });
    }
};

const resetPassword = async (req, res) => {
    const { id, token, password } = req.body;
    if (!id || !token || !password) return res.status(400).json({ message: 'Faltan datos' });

    try {
        const entry = resetTokens.get(Number(id));
        if (!entry) return res.status(400).json({ message: 'Token invalido' });
        if (entry.expiresAt < Date.now()) return res.status(400).json({ message: 'Token invalido' });

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        if (tokenHash !== entry.tokenHash) return res.status(400).json({ message: 'Token invalido' });

        const user = await Usuario.findByPk(id);
        if (!user) return res.status(400).json({ message: 'El usuario no existe' });

        user.password = await bcrypt.hash(password, 10);
        await user.save();

        resetTokens.delete(Number(id));

        return res.status(201).json({ message: 'Contraseña actualizada exitosamente' });
    } catch (error) {
        return res.status(500).json({ message: 'Error al resetear contraseña' });
    }
};

// Función para actualizar perfil de usuario
const updateProfile = async (req, res) => {
    const { id } = req.params;
    const { nombre, email, edad, documento_identidad, telefono } = req.body;

    try {
        // Verificar que el usuario existe
        const user = await Usuario.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        // Verificar que el email no esté en uso por otro usuario
        if (email && email !== user.email) {
            const emailExists = await Usuario.findOne({ where: { email } });
            if (emailExists) {
                return res.status(400).json({ message: 'El email ya está en uso' });
            }
        }

        // Verificar que el DNI no esté en uso por otro usuario
        if (documento_identidad && documento_identidad !== user.documento_identidad) {
            const dniExists = await Usuario.findOne({ where: { documento_identidad } });
            if (dniExists) {
                return res.status(400).json({ message: 'El DNI ya está registrado' });
            }
        }

        // Actualizar los campos proporcionados
        const updateData = {};
        if (nombre !== undefined) updateData.nombre = nombre;
        if (email !== undefined) updateData.email = email;
        if (edad !== undefined) updateData.edad = edad;
        if (documento_identidad !== undefined) updateData.documento_identidad = documento_identidad;
        if (telefono !== undefined) updateData.telefono = telefono;

        await user.update(updateData);

        // Devolver el usuario actualizado (sin la contraseña)
        const updatedUser = {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            edad: user.edad,
            documento_identidad: user.documento_identidad,
            telefono: user.telefono,
            rol: user.rol
        };

        return res.json({ 
            message: 'Perfil actualizado correctamente', 
            data: updatedUser 
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        return res.status(500).json({ 
            message: 'Error al actualizar el perfil', 
            error: error.message 
        });
    }
};

module.exports = { register, login, forgotPassword, resetPassword, updateProfile };
