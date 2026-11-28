'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('solicitacoes', [
      {
        id: 1,
        aluno_id: 1,
        concedente_id: 1,
        modalidade: 'ESTAGIO_REGULAR',
        status: 'EM_EXECUCAO',
        criada_em: '2026-08-01T12:00:00.000Z',
        enviada_em: '2026-08-02T12:00:00.000Z'
      },
      {
        id: 2,
        aluno_id: 2,
        concedente_id: 2,
        modalidade: 'EQUIVALENCIA',
        status: 'CONCLUIDO',
        criada_em: '2026-07-01T12:00:00.000Z',
        enviada_em: '2026-07-02T12:00:00.000Z'
      },
      {
        id: 3,
        aluno_id: 1,
        concedente_id: null,
        modalidade: 'EQUIPARACAO',
        status: 'AGUARDANDO_CORRECAO',
        criada_em: '2026-09-01T12:00:00.000Z',
        enviada_em: '2026-09-02T12:00:00.000Z'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('solicitacoes', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2,
          3
        ]
      }
    }, {});
  }
};
