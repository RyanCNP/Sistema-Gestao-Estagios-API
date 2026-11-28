'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('historico_status', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      solicitacao_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'solicitacoes',
          key: 'id'
        }
      },
      status_anterior: {
        type: Sequelize.STRING,
        allowNull: true
      },
      status_novo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      autor_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        }
      },
      motivo: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      data_hora: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('historico_status');
  }
};
