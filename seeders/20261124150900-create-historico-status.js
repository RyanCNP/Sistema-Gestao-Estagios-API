'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('historico_status', [
      {
        id: 1,
        solicitacao_id: 1,
        status_anterior: null,
        status_novo: 'RASCUNHO',
        autor_id: 1,
        motivo: 'Solicitação fictícia criada para demonstração.',
        data_hora: '2026-08-01T12:00:00.000Z'
      },
      {
        id: 2,
        solicitacao_id: 1,
        status_anterior: 'RASCUNHO',
        status_novo: 'ENVIADO',
        autor_id: 1,
        motivo: 'Documentos iniciais enviados.',
        data_hora: '2026-08-02T12:00:00.000Z'
      },
      {
        id: 3,
        solicitacao_id: 1,
        status_anterior: 'ENVIADO',
        status_novo: 'EM_CONFERENCIA',
        autor_id: 3,
        motivo: 'Conferência documental iniciada.',
        data_hora: '2026-08-03T12:00:00.000Z'
      },
      {
        id: 4,
        solicitacao_id: 1,
        status_anterior: 'EM_CONFERENCIA',
        status_novo: 'EM_ANALISE_ACADEMICA',
        autor_id: 4,
        motivo: 'Documentação encaminhada para análise acadêmica.',
        data_hora: '2026-08-05T12:00:00.000Z'
      },
      {
        id: 5,
        solicitacao_id: 1,
        status_anterior: 'EM_ANALISE_ACADEMICA',
        status_novo: 'AGUARDANDO_ASSINATURA',
        autor_id: 5,
        motivo: 'Análise concluída; aguardando formalização.',
        data_hora: '2026-08-07T12:00:00.000Z'
      },
      {
        id: 6,
        solicitacao_id: 1,
        status_anterior: 'AGUARDANDO_ASSINATURA',
        status_novo: 'FORMALIZADO',
        autor_id: 3,
        motivo: 'Formalização registrada para demonstração.',
        data_hora: '2026-08-09T12:00:00.000Z'
      },
      {
        id: 7,
        solicitacao_id: 1,
        status_anterior: 'FORMALIZADO',
        status_novo: 'EM_EXECUCAO',
        autor_id: 3,
        motivo: 'Início do acompanhamento do estágio.',
        data_hora: '2026-08-10T12:00:00.000Z'
      },
      {
        id: 8,
        solicitacao_id: 2,
        status_anterior: null,
        status_novo: 'RASCUNHO',
        autor_id: 2,
        motivo: 'Solicitação fictícia criada para demonstração.',
        data_hora: '2026-07-01T12:00:00.000Z'
      },
      {
        id: 9,
        solicitacao_id: 2,
        status_anterior: 'RASCUNHO',
        status_novo: 'ENVIADO',
        autor_id: 2,
        motivo: 'Comprovação de vínculo enviada.',
        data_hora: '2026-07-02T12:00:00.000Z'
      },
      {
        id: 10,
        solicitacao_id: 2,
        status_anterior: 'ENVIADO',
        status_novo: 'EM_ANALISE_ACADEMICA',
        autor_id: 3,
        motivo: 'Solicitação encaminhada para análise acadêmica.',
        data_hora: '2026-07-05T12:00:00.000Z'
      },
      {
        id: 11,
        solicitacao_id: 2,
        status_anterior: 'EM_ANALISE_ACADEMICA',
        status_novo: 'CONCLUIDO',
        autor_id: 5,
        motivo: 'Parecer deferido; horas reconhecidas registradas.',
        data_hora: '2026-08-10T12:00:00.000Z'
      },
      {
        id: 12,
        solicitacao_id: 3,
        status_anterior: null,
        status_novo: 'RASCUNHO',
        autor_id: 1,
        motivo: 'Solicitação fictícia criada para demonstração.',
        data_hora: '2026-09-01T12:00:00.000Z'
      },
      {
        id: 13,
        solicitacao_id: 3,
        status_anterior: 'RASCUNHO',
        status_novo: 'ENVIADO',
        autor_id: 1,
        motivo: 'Documentação inicial enviada.',
        data_hora: '2026-09-02T12:00:00.000Z'
      },
      {
        id: 14,
        solicitacao_id: 3,
        status_anterior: 'ENVIADO',
        status_novo: 'AGUARDANDO_CORRECAO',
        autor_id: 4,
        motivo: 'Comprovante complementar solicitado.',
        data_hora: '2026-09-05T12:00:00.000Z'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('historico_status', {
      id: {
        [Sequelize.Op.in]: [
          1, 2, 3, 4, 5, 6, 7,
          8, 9, 10, 11,
          12, 13, 14
        ]
      }
    }, {});
  }
};
