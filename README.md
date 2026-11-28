# Sistema-Gestao-Estagios
API RESTful para Gestão de Estágios Supervisionados - Projeto de Equivalência de Estágio (Fatec Votorantim - Benedicto Pagliato).

## Desenvolvimento

1. Instale as dependências com `npm install`.
2. Copie `.env-example` para `.env`.
3. Gere uma chave criptograficamente segura para `JWT_SECRET`:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Copie o resultado para `JWT_SECRET=` no `.env`. São 32 bytes aleatórios (64 caracteres hexadecimais); não compartilhe nem versione esse valor.
4. Crie o banco e carregue os dados demonstrativos com `npm run migrate` e `npm run seed`.
5. Inicie a API com `npm run dev`.

O login é feito em `POST /auth/login` com `email` e `password`. Use o token retornado como `Authorization: Bearer <token>` nas demais rotas. Para usuários com perfil `ALUNO`, a resposta inclui `usuario.aluno_id`, obtido pela associação ao usuário autenticado. Esse campo também é retornado em `GET /usuarios/me`. Ao criar uma solicitação, envie `modalidade` e `concedente_id`; a API identifica o aluno pelo token e não usa eventual `aluno_id` enviado pelo cliente. As senhas novas são armazenadas com bcrypt; hashes scrypt existentes são verificados e atualizados para bcrypt após um login válido.

## Testando requisições HTTP no VS Code

Os exemplos de requisição ficam em `tests/http`, com um arquivo `.http` separado para cada recurso da API. Para executá-los no VS Code:

1. Instale a extensão **REST Client**, de Huachao Mao (`humao.rest-client`), pela aba Extensions do VS Code. Não é necessário instalar uma biblioteca npm para executar esses arquivos.
2. Siga os passos de Desenvolvimento acima para configurar o `.env`, preparar o banco e iniciar a API com `npm run dev`.
3. Abra `tests/http/auth.http`, substitua os dados de exemplo por uma conta existente e clique em **Send Request** acima da requisição. Com os dados de demonstração carregados pelos seeders, use `secretaria@example.com` para testes operacionais ou `admin@example.com` para as rotas administrativas; ambas usam a senha `EstagioDemo@2026`.
4. Copie o campo `token` da resposta do login para a variável `@token` no arquivo `.http` que deseja testar. O token expira após uma hora; faça login novamente quando necessário.
5. Execute cada requisição clicando em **Send Request**. As linhas `###` separam as requisições dentro de cada arquivo.

Os arquivos protegidos usam `@baseUrl = http://localhost:3000`; ajuste essa variável se a API estiver em outro endereço ou porta. Ajuste também os IDs e demais valores de exemplo para dados existentes no seu banco. Cada rota exige o perfil adequado, e as rotas de aluno respeitam o vínculo do usuário autenticado. Os seeders criam contas de demonstração para Aluno, Secretaria, Professor, Coordenação e `ADMIN`. As credenciais são fictícias e destinadas somente a ambientes locais/de demonstração; não as utilize em produção.

As rotas de recursos exigem autenticação e autorização pelo perfil associado à conta no banco:

| Perfil | Acesso |
| --- | --- |
| Aluno | Consulta apenas seu cadastro, solicitações e dados vinculados; cria solicitações próprias e edita conteúdo enquanto estiver em rascunho ou aguardando correção. |
| Secretaria | Consulta os processos e gerencia cadastros de alunos e concedentes; pode manter cursos. |
| Professor | Consulta os processos e emite pareceres. |
| Coordenação | Consulta os processos, mantém cursos e emite pareceres acadêmicos. |
| Direção | Consulta somente dossiês nos estados `AGUARDANDO_ASSINATURA` e `FORMALIZADO`. |
| Administrador técnico | Gerencia usuários e cursos/concedentes, sem acesso para criar pareceres ou consultar dados acadêmicos. |

O acesso a documentos, pareceres, relatórios, planos, horas e histórico segue a solicitação correspondente; alunos só acessam dados dos próprios processos. A API ainda não oferece endpoints para transicionar estados, registrar assinatura simulada ou fazer upload de documentos. O histórico e os documentos são somente leitura nesta versão.

A gestão de contas é restrita ao perfil `ADMIN` em `GET/POST /usuarios`, `GET/PATCH /usuarios/:id`; os demais perfis acessam apenas `GET /usuarios/me`.

HTTPS não é requisito funcional do MVP descrito no PDF. A API fica preparada para TLS direto usando `TLS_CERT_PATH`/`TLS_KEY_PATH` ou para TLS terminado em um proxy confiável com `TLS_TERMINATED_BY_PROXY=true`; em desenvolvimento, essas variáveis podem ficar vazias. Como proteção, quando `NODE_ENV=production`, a aplicação exige TLS direto ou a configuração do proxy. Use sempre um `JWT_SECRET` forte e exclusivo.
