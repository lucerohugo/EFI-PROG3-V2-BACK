'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Habitaciones', 'url_imagen', {
      type: Sequelize.STRING,
      allowNull: true,
      after: 'disponible'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Habitaciones', 'url_imagen');
  }
};
