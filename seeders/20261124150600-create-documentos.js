'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('documentos', [
      {
        id: 1,
        solicitacao_id: 1,
        tipo: 'TCE',
        nome_arquivo: 'tce-demonstracao.pdf',
        caminho_seguro: 'demo/sol-demo-regular-001/tce-demonstracao.pdf',
        enviado_por: 1,
        data_envio: '2026-08-02T12:00:00.000Z'
      },
      {
        id: 2,
        solicitacao_id: 1,
        tipo: 'PAE',
        nome_arquivo: 'pae-demonstracao.pdf',
        caminho_seguro: 'demo/sol-demo-regular-001/pae-demonstracao.pdf',
        enviado_por: 1,
        data_envio: '2026-08-02T12:05:00.000Z'
      },
      {
        id: 3,
        solicitacao_id: 2,
        tipo: 'COMPROVANTE_VINCULO',
        nome_arquivo: 'comprovante-vinculo-demonstracao.pdf',
        caminho_seguro: 'demo/sol-demo-equivalencia-001/comprovante-vinculo.pdf',
        enviado_por: 2,
        data_envio: '2026-07-02T12:00:00.000Z'
      },
      {
        id: 4,
        solicitacao_id: 2,
        tipo: 'RELATORIO_ORIENTADOR',
        nome_arquivo: 'relatorio-final-demonstracao.pdf',
        caminho_seguro: 'demo/sol-demo-equivalencia-001/relatorio-final.pdf',
        enviado_por: 2,
        data_envio: '2026-08-05T12:00:00.000Z'
      },
      {
        id: 5,
        solicitacao_id: 3,
        tipo: 'OUTRO',
        nome_arquivo: 'atividades-demonstracao.pdf',
        caminho_seguro: 'demo/sol-demo-equiparacao-001/atividades.pdf',
        enviado_por: 1,
        data_envio: '2026-09-02T12:00:00.000Z'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('documentos', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2,
          3,
          4,
          5
        ]
      }
    }, {});
  }
};
