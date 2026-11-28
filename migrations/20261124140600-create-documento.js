'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('documentos', {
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
      nome_arquivo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      caminho_seguro: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      enviado_por: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        }
      },
      data_envio: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('documentos');
  }
};
