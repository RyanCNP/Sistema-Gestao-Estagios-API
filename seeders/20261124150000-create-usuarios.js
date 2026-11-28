'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'EstagioDemo@2026';

function hashDemoPassword() {
  return bcrypt.hashSync(DEMO_PASSWORD, 12);
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.bulkInsert('usuarios', [
      {
        id: 1,
        nome: 'Estudante Demonstração 1',
        email: 'aluno1@example.com',
        senha_hash: hashDemoPassword(1),
        perfil: 'ALUNO',
        ativo: true
      },
      {
        id: 2,
        nome: 'Estudante Demonstração 2',
        email: 'aluno2@example.com',
        senha_hash: hashDemoPassword(2),
        perfil: 'ALUNO',
        ativo: true
      },
      {
        id: 3,
        nome: 'Secretaria Demonstração',
        email: 'secretaria@example.com',
        senha_hash: hashDemoPassword(3),
        perfil: 'SECRETARIA',
        ativo: true
      },
      {
        id: 4,
        nome: 'Professor Demonstração',
        email: 'professor@example.com',
        senha_hash: hashDemoPassword(4),
        perfil: 'PROFESSOR',
        ativo: true
      },
      {
        id: 5,
        nome: 'Coordenação Demonstração',
        email: 'coordenacao@example.com',
        senha_hash: hashDemoPassword(5),
        perfil: 'COORDENACAO',
        ativo: true
      },
      {
        id: 6,
        nome: 'Administrador Demonstração',
        email: 'admin@example.com',
        senha_hash: hashDemoPassword(6),
        perfil: 'ADMIN',
        ativo: true
      }
    ], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('usuarios', {
      id: {
        [Sequelize.Op.in]: [
          1,
          2,
          3,
          4,
          5,
          6
        ]
      }
    }, {});
  }
};
