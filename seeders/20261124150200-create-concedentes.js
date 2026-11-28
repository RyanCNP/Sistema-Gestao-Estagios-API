'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('concedentes', [
      {
        id: 1,
        razao_social: 'Empresa Exemplo de Tecnologia Ltda.',
        identificador: 'ID-FICTICIO-001',
        contato: 'contato@empresa-exemplo.test',
        situacao_convenio_declarada: 'ATIVO'
      },
      {
        id: 2,
        razao_social: 'Instituto Exemplo de Inovação',
        identificador: 'ID-FICTICIO-002',
        contato: 'contato@instituto-exemplo.test',
        situacao_convenio_declarada: 'EM_ANALISE'
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('concedentes', {
      id: {
        [Sequelize.Op.in]: [1, 2]
      }
    }, {});
  }
};
