'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('notificacoes', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      usuario_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      solicitacao_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'solicitacoes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      titulo: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mensagem: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      status_solicitacao: {
        type: Sequelize.STRING,
        allowNull: false
      },
      criada_em: {
        type: Sequelize.STRING,
        allowNull: false
      },
      lida_em: {
        type: Sequelize.STRING,
        allowNull: true
      },
      status_email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      email_enviado_em: {
        type: Sequelize.STRING,
        allowNull: true
      }
    });

    await queryInterface.addIndex('notificacoes', ['usuario_id', 'criada_em']);
    await queryInterface.addIndex('notificacoes', ['status_email', 'criada_em']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('notificacoes');
  }
};
