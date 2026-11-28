'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('planos_atividade', [
      {
        id: 1,
        solicitacao_id: 1,
        descricao: 'Desenvolvimento de funcionalidades para aplicação web.',
        tecnicas: 'JavaScript, TypeScript, APIs REST e testes automatizados.',
        periodo_inicio: '2026-08-03',
        periodo_fim: '2026-12-18',
        horas_previstas: 240
      },
      {
        id: 2,
        solicitacao_id: 3,
        descricao: 'Atividades acadêmicas e tecnológicas para análise de equiparação.',
        tecnicas: 'Pesquisa, documentação técnica e desenvolvimento de protótipos.',
        periodo_inicio: '2026-03-02',
        periodo_fim: '2026-06-30',
        horas_previstas: 180
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('planos_atividade', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2
        ]
      }
    }, {});
  }
};
