'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('pareceres', {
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
      avaliador_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        }
      },
      resultado: {
        type: Sequelize.STRING,
        allowNull: false
      },
      justificativa: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      data: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('pareceres');
  }
};
