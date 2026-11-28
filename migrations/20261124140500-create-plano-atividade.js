'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('planos_atividade', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      solicitacao_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: 'solicitacoes',
          key: 'id'
        }
      },
      descricao: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      tecnicas: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      periodo_inicio: {
        type: Sequelize.STRING,
        allowNull: false
      },
      periodo_fim: {
        type: Sequelize.STRING,
        allowNull: false
      },
      horas_previstas: {
        type: Sequelize.INTEGER,
        allowNull: false
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('planos_atividade');
  }
};
