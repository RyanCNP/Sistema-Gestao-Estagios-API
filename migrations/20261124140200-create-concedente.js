'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('concedentes', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      razao_social: {
        type: Sequelize.STRING,
        allowNull: false
      },
      identificador: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      contato: {
        type: Sequelize.STRING,
        allowNull: false
      },
      situacao_convenio_declarada: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'NAO_INFORMADO'
      },
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('concedentes');
  }
};
