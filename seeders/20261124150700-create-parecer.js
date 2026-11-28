'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('pareceres', [
      {
        id: 1,
        solicitacao_id: 2,
        avaliador_id: 5,
        resultado: 'DEFERIDO',
        justificativa: 'Documentação fictícia analisada; deferimento integral para demonstração.',
        data: '2026-08-10T12:00:00.000Z'
      },
      {
        id: 2,
        solicitacao_id: 3,
        avaliador_id: 4,
        resultado: 'SOLICITAR_AJUSTE',
        justificativa: 'Anexar comprovante complementar das atividades para continuidade da análise.',
        data: '2026-09-05T12:00:00.000Z'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('pareceres', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2
        ]
      }
    }, {});
  }
};
