'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Usuario extends Model {
    static associate(models) {
      // Relación directa con reservas
      Usuario.hasMany(models.Reserva, { foreignKey: 'id_cliente', as: 'reservas' });
    }
  }

  Usuario.init({
    nombre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true }
    },
    edad: DataTypes.INTEGER,
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    documento_identidad: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'DNI del usuario (requerido solo para clientes)'
    },
    telefono: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Teléfono del usuario'
    },
    rol: {
      type: DataTypes.ENUM('admin', 'empleado', 'cliente'),
      allowNull: false,
      defaultValue: 'cliente'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'Usuario',
  });

  return Usuario;
};
