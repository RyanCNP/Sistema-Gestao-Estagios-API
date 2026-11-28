'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('pareceres', 'etapa', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('pareceres', 'horas_reconhecidas', {
      type: Sequelize.INTEGER,
      allowNull: true
    });
    await queryInterface.createTable('assinaturas_solicitacao', {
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
      usuario_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        }
      },
      tipo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      registrada_em: {
        type: Sequelize.STRING,
        allowNull: false
      },
      observacao: {
        type: Sequelize.TEXT,
        allowNull: false
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('assinaturas_solicitacao');
    await queryInterface.removeColumn('pareceres', 'horas_reconhecidas');
    await queryInterface.removeColumn('pareceres', 'etapa');
  }
};