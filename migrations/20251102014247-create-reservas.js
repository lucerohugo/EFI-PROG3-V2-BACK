'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Reservas', {
      id:               { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      id_habitacion:    { type: Sequelize.INTEGER, allowNull: false,
                          references: { model: 'Habitaciones', key: 'id' },
                          onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      id_cliente:       { type: Sequelize.INTEGER, allowNull: false,
                          references: { model: 'Usuarios', key: 'id' },
                          onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      fecha_inicio:     { type: Sequelize.DATEONLY, allowNull: false },
      fecha_fin:        { type: Sequelize.DATEONLY, allowNull: false },
      total:            { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      estado:           { type: Sequelize.ENUM('confirmada', 'cancelada'), allowNull: false, defaultValue: 'confirmada' },
      createdAt:        { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt:        { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Reservas');
  }
};
