'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('solicitacoes', 'protocolo', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('solicitacoes', 'seguro_status', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'PENDENTE'
    });
    await queryInterface.addColumn('solicitacoes', 'seguro_responsavel', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addIndex('solicitacoes', ['protocolo'], {
      unique: true,
      name: 'solicitacoes_protocolo_unique'
    });

    await queryInterface.addColumn('relatorios', 'periodo_inicio', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('relatorios', 'periodo_fim', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('relatorios', 'justificativa_avaliacao', {
      type: Sequelize.TEXT,
      allowNull: true
    });
    await queryInterface.addColumn('relatorios', 'avaliado_por', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
      onDelete: 'SET NULL'
    });
    await queryInterface.addColumn('relatorios', 'avaliado_em', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.createTable('auditorias', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      ator_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'usuarios', key: 'id' },
        onDelete: 'SET NULL'
      },
      ator_perfil: {
        type: Sequelize.STRING,
        allowNull: false
      },
      acao: {
        type: Sequelize.STRING,
        allowNull: false
      },
      entidade: {
        type: Sequelize.STRING,
        allowNull: false
      },
      entidade_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      dados_anteriores: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      dados_novos: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      motivo: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      data_hora: {
        type: Sequelize.STRING,
        allowNull: false
      }
    });
    await queryInterface.addIndex('auditorias', ['entidade', 'entidade_id']);
    await queryInterface.addIndex('auditorias', ['data_hora']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('auditorias');
    await queryInterface.removeColumn('relatorios', 'avaliado_em');
    await queryInterface.removeColumn('relatorios', 'avaliado_por');
    await queryInterface.removeColumn('relatorios', 'justificativa_avaliacao');
    await queryInterface.removeColumn('relatorios', 'periodo_fim');
    await queryInterface.removeColumn('relatorios', 'periodo_inicio');
    await queryInterface.removeIndex(
      'solicitacoes',
      'solicitacoes_protocolo_unique'
    );
    await queryInterface.removeColumn('solicitacoes', 'seguro_responsavel');
    await queryInterface.removeColumn('solicitacoes', 'seguro_status');
    await queryInterface.removeColumn('solicitacoes', 'protocolo');
  }
};
