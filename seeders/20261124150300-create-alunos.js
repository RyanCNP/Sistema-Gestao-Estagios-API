'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('alunos', [
      {
        id: 1,
        usuario_id: 1,
        matricula: 'DEMO-2026-001',
        curso_id: 1,
        situacao_matricula: 'REGULAR'
      },
      {
        id: 2,
        usuario_id: 2,
        matricula: 'DEMO-2026-002',
        curso_id: 2,
        situacao_matricula: 'REGULAR'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('alunos', {
      id: {
        [Sequelize.Op.in]: [1, 2]
      }
    }, {});
  }
};
