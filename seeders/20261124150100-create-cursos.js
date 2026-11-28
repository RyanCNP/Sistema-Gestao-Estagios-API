'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('cursos', [
      {
        id: 1,
        nome: 'Tecnologia em Sistemas para Internet (Demonstração)',
        carga_horaria_estagio: 240,
        permite_equiparacao: true
      },
      {
        id: 2,
        nome: 'Tecnologia em Gestão (Demonstração)',
        carga_horaria_estagio: 200,
        permite_equiparacao: false
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('cursos', {
      id: {
        [Sequelize.Op.in]: [1, 2]
      }
    }, {});
  }
};
