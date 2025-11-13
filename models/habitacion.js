'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Habitacion extends Model {
    static associate(models) {
      Habitacion.hasMany(models.Reserva, { foreignKey: 'id_habitacion', as: 'reservas' });
    }
  }

  Habitacion.init({
    numero_habitacion: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    tipo:              { type: DataTypes.STRING,  allowNull: false }, // 'individual' | 'doble' | 'suite'
    precio_noche:      { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    disponible:        { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    url_imagen:        { type: DataTypes.STRING,  allowNull: true }
  }, {
    sequelize,
    modelName: 'Habitacion',
    tableName: 'Habitaciones'
  });

  return Habitacion;
};
