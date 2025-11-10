'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Habitaciones', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      numero_habitacion: { type: Sequelize.INTEGER, allowNull: false, unique: true },
      tipo: { type: Sequelize.STRING, allowNull: false },
      precio_noche: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      disponible: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Habitaciones');
  }
};
