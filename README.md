# Sistema-Gestao-Estagios
API RESTful para Gestão de Estágios Supervisionados - Trabalho de Equivalência de Estágio (Fatec Votorantim - Benedicto Pagliato).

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


Configure `DOCUMENT_STORAGE_PATH` para escolher o diretório local privado dos
PDFs; o padrão é `./storage/documents`, ignorado pelo Git e não servido como
conteúdo estático.

Para habilitar notificações por e-mail, configure `SMTP_HOST`, `SMTP_PORT`,
`SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` e `SMTP_FROM` no `.env`.
`SMTP_USER` e `SMTP_PASSWORD` podem ficar vazios quando o servidor SMTP não
exigir autenticação. Sem `SMTP_HOST` e `SMTP_FROM`, as notificações permanecem
disponíveis no sistema e o envio de e-mail fica desativado. Configure
`WEB_ORIGINS` com as origens da aplicação web, separadas por vírgula, para
autorizar a conexão Socket.IO.

Para geração da senha de app siga as intruções oficiais do Suporte da Google: https://support.google.com/mail/answer/185833?hl=pt-br

## Contas de teste

Depois de executar `npm run seed`, use uma destas contas demonstrativas. A senha
é `EstagioDemo@2026` para todas:

| Perfil | E-mail |
| --- | --- |
| Aluno 1 | `aluno1@example.com` |
| Aluno 2 | `aluno2@example.com` |
| Secretaria | `secretaria@example.com` |
| Professor | `professor@example.com` |
| Coordenação | `coordenacao@example.com` |
| Administrador técnico | `admin@example.com` |

O seeder não cria uma conta de Direção. Essas credenciais são somente para
ambientes locais/de demonstração; não as utilize em produção. Registros que já
existem são ignorados pelo seeder, portanto executá-lo novamente não redefine
senhas existentes.

O login é feito em `POST /auth/login` com `email` e `password`. Use o token retornado como `Authorization: Bearer <token>` nas demais rotas. Para usuários com perfil `ALUNO`, a resposta inclui `usuario.aluno_id`, obtido pela associação ao usuário autenticado. Esse campo também é retornado em `GET /usuarios/me`. Ao criar uma solicitação, envie `modalidade` e `concedente_id`; a API identifica o aluno pelo token e não usa eventual `aluno_id` enviado pelo cliente. As senhas novas são armazenadas com bcrypt; hashes scrypt existentes são verificados e atualizados para bcrypt após um login válido.

## Testando requisições HTTP no VS Code

Os exemplos de requisição ficam em `tests/http`, com arquivos `.http` por recurso e um roteiro ponta a ponta em `fluxo-principal.http`. Para executá-los no VS Code:

1. Instale a extensão **REST Client**, de Huachao Mao (`humao.rest-client`), pela aba Extensions do VS Code. Não é necessário instalar uma biblioteca npm para executar esses arquivos.
2. Siga os passos de Desenvolvimento acima para configurar o `.env`, preparar o banco e iniciar a API com `npm run dev`.
3. Abra `tests/http/auth.http`, substitua os dados de exemplo por uma conta existente na seção [Contas de teste](#contas-de-teste) e clique em **Send Request** acima da requisição.
4. Copie o campo `token` da resposta do login para a variável `@token` no arquivo `.http` que deseja testar. O token expira após uma hora; faça login novamente quando necessário.
5. Execute cada requisição clicando em **Send Request**. As linhas `###` separam as requisições dentro de cada arquivo.

Os arquivos protegidos usam `@baseUrl = http://localhost:3000`; ajuste essa variável se a API estiver em outro endereço ou porta. Ajuste também os IDs e demais valores de exemplo para dados existentes no seu banco. Cada rota exige o perfil adequado, e as rotas de aluno respeitam o vínculo do usuário autenticado. Os seeders criam contas de demonstração para Aluno, Secretaria, Professor, Coordenação e `ADMIN`. As credenciais são fictícias e destinadas somente a ambientes locais/de demonstração; não as utilize em produção.

Para demonstrar o fluxo completo sem copiar manualmente tokens e IDs entre
arquivos, use `tests/http/fluxo-principal.http`. Execute as requisições na ordem
indicada, uma por vez; o REST Client reutiliza as respostas nomeadas. Antes,
ajuste `@pdfPath` para o caminho absoluto de um PDF local. O fluxo cria uma conta
de Direção com e-mail aleatório em cada execução e percorre solicitação,
documentos, pareceres, formalização, relatórios e encerramento.

As rotas de recursos exigem autenticação e autorização pelo perfil associado à conta no banco:

| Perfil | Acesso |
| --- | --- |
| Aluno | Consulta apenas seu cadastro, solicitações e dados vinculados; cria solicitações próprias e edita conteúdo enquanto estiver em rascunho ou aguardando correção. |
| Secretaria | Consulta os processos e gerencia cadastros de alunos e concedentes; pode manter cursos. |
| Professor | Consulta os processos e emite pareceres. |
| Coordenação | Consulta os processos, mantém cursos e emite pareceres acadêmicos. |
| Direção | Consulta somente dossiês nos estados `AGUARDANDO_ASSINATURA` e `FORMALIZADO`. |
| Administrador técnico | Gerencia usuários e cursos/concedentes, sem acesso para criar pareceres ou consultar dados acadêmicos. |

O acesso a documentos, pareceres, relatórios, planos, horas, assinaturas simuladas e histórico segue a solicitação correspondente; alunos só acessam dados dos próprios processos. As transições permitidas são executadas pelo backend e cada uma grava autor, origem, destino, motivo e data no histórico. Alterações administrativas e ações relevantes também são persistidas em `auditorias`; somente o perfil `ADMIN` pode consultar `GET /auditorias`. Os dados auditados de usuários nunca incluem senhas ou hashes.

## Banco de dados e relacionamentos

O banco SQLite é gerenciado pelo Sequelize e tem 15 tabelas criadas pelas
migrations. A estrutura é organizada em torno de `solicitacoes`, que conecta o
aluno, a concedente (quando aplicável), os documentos e as etapas de análise,
execução e acompanhamento. As relações abaixo refletem as chaves estrangeiras
e restrições `UNIQUE` do esquema:

| Tabela relacionada | Cardinalidade | Chave estrangeira | Observação |
| --- | :---: | --- | --- |
| `usuarios` → `alunos` | 1 : 0..1 | `alunos.usuario_id` | Única por aluno; nem todo usuário é aluno. |
| `cursos` → `alunos` | 1 : N | `alunos.curso_id` | Cada aluno pertence a um curso. |
| `alunos` → `solicitacoes` | 1 : N | `solicitacoes.aluno_id` | Cada solicitação pertence a um aluno. |
| `concedentes` → `solicitacoes` | 1 : N | `solicitacoes.concedente_id` | O vínculo na solicitação é opcional. |
| `solicitacoes` → `planos_atividade` | 1 : 0..1 | `planos_atividade.solicitacao_id` | Única por solicitação; o plano sempre pertence a uma solicitação. |
| `solicitacoes` → `assinaturas_solicitacao` | 1 : 0..1 | `assinaturas_solicitacao.solicitacao_id` | Única por solicitação; registro de ciência institucional simulada. |
| `solicitacoes` → `documentos` | 1 : N | `documentos.solicitacao_id` | Os arquivos binários ficam fora do banco; aqui são guardados metadados. |
| `usuarios` → `documentos` | 1 : N | `documentos.enviado_por` | Usuário que enviou cada documento. |
| `documentos` → `avaliacoes_documentos` | 1 : N | `avaliacoes_documentos.documento_id` | Avaliações documentais preservam o histórico de conferência. |
| `usuarios` → `avaliacoes_documentos` | 1 : N | `avaliacoes_documentos.avaliador_id` | Usuário responsável por cada avaliação. |
| `solicitacoes` → `pareceres` | 1 : N | `pareceres.solicitacao_id` | Pareceres técnicos e acadêmicos do processo. |
| `usuarios` → `pareceres` | 1 : N | `pareceres.avaliador_id` | Usuário que emitiu cada parecer. |
| `solicitacoes` → `registros_hora` | 1 : N | `registros_hora.solicitacao_id` | Lançamentos de horas do estágio. |
| `solicitacoes` → `relatorios` | 1 : N | `relatorios.solicitacao_id` | Relatórios parciais e finais. |
| `documentos` → `relatorios` | 1 : N | `relatorios.arquivo_id` | Opcional por relatório; exclusão do documento define o vínculo como `NULL`. |
| `usuarios` → `relatorios` | 1 : N | `relatorios.avaliado_por` | Opcional; identifica quem avaliou o relatório. |
| `solicitacoes` → `historico_status` | 1 : N | `historico_status.solicitacao_id` | Eventos de transição do workflow. |
| `usuarios` → `historico_status` | 1 : N | `historico_status.autor_id` | Usuário que registrou cada transição. |
| `solicitacoes` → `notificacoes` | 1 : N | `notificacoes.solicitacao_id` | Notificações associadas ao processo. |
| `usuarios` → `notificacoes` | 1 : N | `notificacoes.usuario_id` | Destinatário de cada notificação. |
| `usuarios` → `auditorias` | 1 : N | `auditorias.ator_id` | Opcional; pode ficar `NULL` quando o usuário relacionado é removido. |

Em relações `1 : 0..1`, o registro relacionado pode ainda não existir; quando
existe, a chave estrangeira `UNIQUE` impede mais de um por registro de origem.
As chaves estrangeiras e ações de exclusão são definidas nas migrations; rode
`npm run migrate` para criar ou atualizar o esquema local.

## Workflow

`POST /solicitacoes` cria somente um rascunho e registra essa criação no histórico. Para avançar, use `POST /solicitacoes/:id/transicoes` com `status_novo` e `motivo`. O backend valida o perfil, o estado atual e a etapa permitida:

| Etapa | Transição permitida |
| --- | --- |
| Aluno | `RASCUNHO → ENVIADO`; exige plano de atividades preenchido, matrícula regular e ausência de outro estágio regular aberto. Para estágio regular, também exige concedente. A equiparação só pode ser enviada se o curso permitir no PPC. Após correção, retorna à etapa solicitante; se anexar nova versão durante análise acadêmica, retorna à conferência da Secretaria. `EM_EXECUCAO → EM_AVALIACAO_FINAL` após envio do relatório final; para planos regulares de 240 horas ou mais, o relatório parcial deve estar aprovado primeiro. |
| Secretaria | `ENVIADO → EM_CONFERENCIA`; `EM_CONFERENCIA → AGUARDANDO_CORRECAO` ou `EM_ANALISE_PROFESSOR`; `FORMALIZADO → EM_EXECUCAO`; `EM_AVALIACAO_FINAL → CONCLUIDO`, após aprovação do relatório final pelo Professor. Para encaminhar estágio regular, exige TCE, PAE e confirmação do seguro com responsável registrado. O protocolo interno é atribuído ao encaminhar para análise acadêmica. |
| Professor | `EM_ANALISE_PROFESSOR → EM_ANALISE_COORDENACAO`, `AGUARDANDO_CORRECAO` ou `INDEFERIDO`, conforme o parecer registrado nessa etapa. Durante execução e avaliação final, também avalia relatórios e pode solicitar correção justificada. |
| Coordenação | `EM_ANALISE_COORDENACAO → AGUARDANDO_ASSINATURA`, `CONCLUIDO`, `PARCIAL`, `AGUARDANDO_CORRECAO` ou `INDEFERIDO`, conforme modalidade e parecer. Deferimento parcial exige `horas_reconhecidas` e justificativa. |
| Direção | `AGUARDANDO_ASSINATURA → FORMALIZADO`, somente após parecer favorável do Professor e decisão da Coordenação. O backend grava ciência simulada; não é assinatura oficial. |

Pareceres só podem ser registrados pelo Professor ou pela Coordenação na própria etapa. O campo `etapa` é definido pelo backend; decisões parciais exigem horas reconhecidas. A Direção consulta os registros em `GET /assinaturas-solicitacao/solicitacao/:id`.

### Plano, seguro e protocolo

Cada solicitação precisa ter um plano com descrição, técnicas/competências,
período e horas previstas antes do envio. Para estágio regular, os dados são o
PAE; para equivalência/equiparação descrevem a atividade comprovada. A
Coordenação não pode avançar uma equiparação se o curso não a permitir.

Durante `EM_CONFERENCIA`, somente a Secretaria pode usar
`PATCH /solicitacoes/:id/seguro` com `seguro_status` (`PENDENTE` ou
`CONFIRMADO`) e `seguro_responsavel`. Para estágio regular, o seguro precisa
estar confirmado e o responsável informado antes do encaminhamento acadêmico;
o Aluno não pode alterar esses campos. Ao encaminhar um processo validado, a
API registra um protocolo interno estável no formato `EST-AAAA-000001`.

### Envio e conferência de documentos

O Aluno pode enviar documentos PDF enquanto a solicitação estiver em
`RASCUNHO` ou `AGUARDANDO_CORRECAO`; durante `EM_EXECUCAO`, pode anexar os
relatórios parcial e final. O endpoint
`POST /documentos/solicitacao/:solicitacaoId` recebe `multipart/form-data` com
`tipo` e `arquivo`. São aceitos apenas PDFs de até 10 MB. Os arquivos ficam
fora da pasta pública, em `DOCUMENT_STORAGE_PATH` (padrão
`./storage/documents`); o banco guarda uma chave interna e a resposta não expõe
o caminho físico.

A Secretaria consulta os documentos por
`GET /documentos/solicitacao/:solicitacaoId`, baixa um arquivo por
`GET /documentos/:id/arquivo` e registra uma avaliação em
`POST /documentos/:id/avaliacoes`, com `resultado` (`APROVADO` ou
`AJUSTE_NECESSARIO`) e `justificativa`. A avaliação só pode ser registrada na
etapa `EM_CONFERENCIA`; o histórico preserva cada decisão. A API confere o
formato básico do arquivo, mas não avalia o conteúdo, validade, assinaturas ou
autenticidade — essa análise cabe à Secretaria.

Para encaminhar à análise acadêmica, todos os documentos mais recentes por
tipo precisam estar aprovados pela Secretaria. No estágio regular, isso inclui
TCE e PAE; nas demais modalidades, é necessário ao menos um documento. Um novo
envio substitui a versão considerada mais recente e precisa de nova avaliação.
Se o aluno enviar uma nova versão durante uma correção solicitada na etapa
acadêmica, o retorno passa pela conferência da Secretaria antes de retomar a
análise.
Alunos só podem consultar e baixar documentos dos próprios processos. As
migrations de avaliações documentais e dos campos de protocolo, seguro,
avaliação de relatórios e auditoria são aplicadas com `npm run migrate`; não
execute migrations no banco real sem revisar o ambiente de destino.

### Relatórios e encerramento

`POST /relatorios` recebe `solicitacao_id`, `tipo`, `periodo_inicio`,
`periodo_fim` e o `arquivo_id` de um PDF anexado com tipo correspondente
(`RELATORIO_PARCIAL` ou `RELATORIO_FINAL`). O período precisa estar dentro do
plano, não pode ultrapassar seis meses e os relatórios não podem ficar
separados por mais de seis meses. Para planos regulares de 240 horas ou mais,
um relatório parcial aprovado é pré-requisito para o final.

O Professor avalia a versão mais recente por
`POST /relatorios/:id/avaliacao`, com resultado `APROVADO` ou
`SOLICITAR_AJUSTE` e justificativa obrigatória. Se solicitar ajuste, o processo
retorna ao Aluno; a nova versão mantém o período e passa por nova avaliação.
Após aprovação do relatório final, a Secretaria registra o encerramento com a
transição `EM_AVALIACAO_FINAL → CONCLUIDO`. A Direção lista somente dossiês
autorizados em `GET /solicitacoes/direcao`.

As transições do workflow gravam notificações persistentes para o aluno e para
os perfis da próxima etapa. `GET /notificacoes` lista as notificações do usuário
autenticado e `PATCH /notificacoes/:id/lida` marca uma notificação própria como
lida. Socket.IO envia atualizações ao usuário autenticado em tempo real; o token
é validado no handshake e a conexão termina quando ele expira. O envio de e-mail
ocorre fora da transação do workflow; falhas ficam registradas na notificação e
nunca desfazem uma transição já confirmada. Execute `npm run migrate` para criar
a tabela persistente de notificações.

O MVP contempla o ciclo de solicitação, protocolo interno, análise humana de
documentos e relatórios, formalização demonstrativa, acompanhamento, avaliação
final, encerramento pela Secretaria e trilha de auditoria. A ciência da Direção
continua simulada e não substitui assinatura oficial, SEI ou integração
institucional.

Para validar os fluxos de workflow, documentos e notificações, execute
`npm test` e `npm run build`.

A gestão de contas é restrita ao perfil `ADMIN` em `GET/POST /usuarios`, `GET/PATCH /usuarios/:id`; os demais perfis acessam apenas `GET /usuarios/me`.

HTTPS não é requisito funcional do MVP. A API fica preparada para TLS direto usando `TLS_CERT_PATH`/`TLS_KEY_PATH` ou para TLS terminado em um proxy confiável com `TLS_TERMINATED_BY_PROXY=true`; em desenvolvimento, essas variáveis podem ficar vazias. Como proteção, quando `NODE_ENV=production`, a aplicação exige TLS direto ou a configuração do proxy. Use sempre um `JWT_SECRET` forte e exclusivo.
