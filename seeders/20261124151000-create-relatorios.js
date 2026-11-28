'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('relatorios', [
      {
        id: 1,
        solicitacao_id: 1,
        tipo: 'PARCIAL',
        periodo: '2026-08',
        arquivo_id: null,
        estado_avaliacao: 'PENDENTE'
      },
      {
        id: 2,
        solicitacao_id: 2,
        tipo: 'FINAL',
        periodo: '2026-03-2026-06',
        arquivo_id: 4,
        estado_avaliacao: 'APROVADO'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('relatorios', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2
        ]
      }
    }, {});
  }
};
