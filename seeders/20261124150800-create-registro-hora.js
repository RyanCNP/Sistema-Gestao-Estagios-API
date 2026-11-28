'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('registros_hora', [
      {
        id: 1,
        solicitacao_id: 1,
        data: '2026-08-10',
        horas: 6,
        descricao: 'Implementação de funcionalidade de demonstração.',
        validado: true
      },
      {
        id: 2,
        solicitacao_id: 1,
        data: '2026-08-11',
        horas: 5,
        descricao: 'Revisão de código e elaboração de testes.',
        validado: false
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('registros_hora', {
      id: {
        [Sequelize.Op.in]: [1, 2]
      }
    }, {});
  }
};
