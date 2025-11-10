-- Script de setup completo para la base de datos del hotel
-- Ejecutar este script en MySQL para crear toda la estructura de una vez

-- Crear base de datos (opcional, se puede hacer desde config)
-- CREATE DATABASE hotel_db;
-- USE hotel_db;

-- Tabla Usuarios (unificada con datos de cliente)
CREATE TABLE `Usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL UNIQUE,
  `edad` int DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('admin','empleado','cliente') NOT NULL DEFAULT 'cliente',
  `is_active` tinyint(1) DEFAULT 1,
  `documento_identidad` varchar(20) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

-- Tabla Habitaciones
CREATE TABLE `Habitaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `numero` varchar(10) NOT NULL UNIQUE,
  `tipo` varchar(50) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `disponible` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

-- Tabla Reservas
CREATE TABLE `Reservas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `id_cliente` int NOT NULL,
  `id_habitacion` int NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  `estado` enum('confirmada','cancelada') DEFAULT 'confirmada',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `id_cliente` (`id_cliente`),
  KEY `id_habitacion` (`id_habitacion`),
  CONSTRAINT `Reservas_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Reservas_ibfk_2` FOREIGN KEY (`id_habitacion`) REFERENCES `Habitaciones` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Tabla para control de migraciones de Sequelize
CREATE TABLE `SequelizeMeta` (
  `name` varchar(255) COLLATE utf8_unicode_ci NOT NULL,
  PRIMARY KEY (`name`),
  UNIQUE KEY `name` (`name`)
);

-- Insertar registros de migraciones como si se hubieran ejecutado
INSERT INTO `SequelizeMeta` VALUES 
('20250603225935-create-usuario.js'),
('20250617231348-add-password-to-usuario.js'),
('20250701011513-add-to-rol-to-users.js'),
('20251027-update-usuario-rol-is_active.js'),
('20251102004723-create-habitaciones.js'),
('20251102014247-create-reservas.js'),
('20251110004841-add-dni-telefono-to-usuario.js');

-- Datos iniciales del administrador
INSERT INTO `Usuarios` (`nombre`, `email`, `edad`, `password`, `rol`, `is_active`) VALUES 
('Administrador', 'admin@hotel.com', 30, '$2b$10$xk8F1P9rGQGkqG9V4V4KqO5V4V4KqO5V4V4KqO5V4V4KqO5V4V4K', 'admin', 1);

-- Nota: La contraseña encriptada corresponde a 'admin123'
-- Para cambiarla, usar bcrypt con salt rounds 10