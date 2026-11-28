'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('solicitacoes', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      aluno_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'alunos',
          key: 'id'
        }
      },
      concedente_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'concedentes',
          key: 'id'
        }
      },
      modalidade: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false
      },
      criada_em: {
        type: Sequelize.STRING,
        allowNull: false
      },
      enviada_em: {
        type: Sequelize.STRING,
        allowNull: true
      },
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('solicitacoes');
  }
};
