'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('avaliacoes_documentos', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      documento_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'documentos',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      avaliador_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      perfil_avaliador: {
        type: Sequelize.STRING,
        allowNull: false
      },
      resultado: {
        type: Sequelize.STRING,
        allowNull: false
      },
      justificativa: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      data_hora: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });

    await queryInterface.addIndex('avaliacoes_documentos', [
      'documento_id',
      'id'
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('avaliacoes_documentos');
  }
};
