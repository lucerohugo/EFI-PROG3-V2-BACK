'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Reserva extends Model {
    static associate(models) {
      Reserva.belongsTo(models.Habitacion, { foreignKey: 'id_habitacion', as: 'habitacion' });
      // Apunta directamente a Usuario (id_cliente se mantiene por compatibilidad)
      Reserva.belongsTo(models.Usuario, { foreignKey: 'id_cliente', as: 'usuario' });
    }
  }

  Reserva.init({
    id_habitacion: { type: DataTypes.INTEGER, allowNull: false },
    id_cliente:    { type: DataTypes.INTEGER, allowNull: false },
    fecha_inicio:  { type: DataTypes.DATEONLY, allowNull: false },
    fecha_fin:     { type: DataTypes.DATEONLY, allowNull: false },
    total:         { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    estado:        { type: DataTypes.ENUM('confirmada', 'cancelada'), allowNull: false, defaultValue: 'confirmada' }
  }, {
    sequelize,
    modelName: 'Reserva',
    tableName: 'Reservas'
  });

  return Reserva;
};
