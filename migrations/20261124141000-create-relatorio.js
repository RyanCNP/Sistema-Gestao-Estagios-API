'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('relatorios', {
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
      tipo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      periodo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      arquivo_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'documentos',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      estado_avaliacao: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'PENDENTE'
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('relatorios');
  }
};
