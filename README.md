# BancaTCC

Sistema de agendamento de bancas de TCC e envio do PDF do trabalho, desenvolvido como projeto da N2 da disciplina **Tecnologia de Construção de Software I** (PUC Goiás).

O aluno cadastra o TCC e envia as versões do PDF, o orientador aprova a versão que vai para a banca, o aluno solicita o agendamento da defesa, o coordenador confirma e, no dia da defesa, cada membro registra sua nota e parecer. O sistema calcula a nota final e o resultado.

## Integrante

- Brunno Alexcson

## Tecnologias

- React (criado com Vite) + TypeScript (`strict`)
- Bootstrap 5
- Bootstrap Icons
- React Router
- JSON Server 0.17.4 (API REST simulada a partir do `db.json`)

## Como executar

Pré-requisito: Node.js instalado.

```bash
# 1. Instalar as dependências
npm install

# 2. Subir a API (terminal 1) — http://localhost:3001
npm run api

# 3. Subir a aplicação (terminal 2) — http://localhost:5173
npm run dev
```

Outros comandos:

| Comando | Descrição |
|---|---|
| `npm run build` | Verifica os tipos (`tsc -b`) e gera a versão de produção em `dist/` |
| `npm run lint` | Analisa o código com o ESLint |
| `npm run preview` | Abre a versão gerada pelo `build` |

## Usuários de teste

Todos os usuários usam a senha **`123`**.

| Perfil | Nome | E-mail |
|---|---|---|
| Aluno | Ana Clara | anaclara@pucgo.br |
| Aluno | Bruno Henrique | bruno@pucgo.br |
| Aluno (sem TCC) | Larissa Souza | larissa@pucgo.br |
| Professor | Carlos Lima | carlos@pucgo.br |
| Professor | Ryan Augusto | ryan@pucgo.br |
| Professor | Cláudio Neto | claudio@pucgo.br |
| Professor (externo – UFG) | Pierluigi Francesco | pierluigi@ufg.br |
| Coordenador | Ana Flávia | anaflavia@pucgo.br |

## Dados de teste (`db.json`)

O banco já vem populado para demonstrar as telas:

- **TCC 1** (Ana Clara): apto para banca, com uma versão do PDF rejeitada (v1) e uma aprovada (v2). Possui uma banca **solicitada**, aguardando confirmação do coordenador.
- **TCC 2** (Bruno Henrique): banca **realizada**, com as avaliações dos três membros titulares registradas e resultado **APROVADO** (nota final 8,5).
- **Larissa Souza:** aluna sem TCC, para demonstrar o fluxo completo desde o cadastro do TCC (RF05) até o resultado da banca.

## Telas e rotas

| Rota | Página | Perfil | Requisitos |
|---|---|---|---|
| `/login` | `Login.tsx` | Todos | RF01 |
| `/meu-tcc` | `PainelAluno.tsx` | Aluno | RF05 |
| `/envio-pdf` | `EnvioPdf.tsx` | Aluno | RF06, RF07, RF08 |
| `/solicitar-banca` | `SolicitarBanca.tsx` | Aluno | RF10, RF11 |
| `/orientandos` | `Orientandos.tsx` | Professor | RF08, RF09 |
| `/minhas-bancas` | `AvaliacaoBanca.tsx` | Professor | RF13, RF14 |
| `/agenda` | `AgendaBancas.tsx` | Coordenador | RF11, RF12 |
| `/salas` | `Salas.tsx` | Coordenador | RF02 |
| `/periodos` | `Periodos.tsx` | Coordenador | RF03 |
| `/professores` | `Professores.tsx` | Coordenador | RF04 |

Depois do login, cada perfil abre a sua tela inicial (aluno: `/meu-tcc`; professor: `/orientandos`; coordenador: `/agenda`). Sem login, qualquer endereço leva a `/login`; a rota de outro perfil leva à tela inicial do próprio perfil.

## Regras das telas

- **Login simulado (RF01):** o login busca o usuário em `/usuarios` pelo e-mail e pela senha. Os dados de quem entrou (sem a senha) ficam no `localStorage`, e as rotas de cada perfil são protegidas no `App.tsx`.
- **Presidente da banca:** é sempre o orientador do TCC, com o convite já aceito. O aluno escolhe os dois avaliadores e o suplente, todos diferentes entre si e do orientador.
- **Conflito de sala (RF11):** verificado ao solicitar, ao confirmar e ao reagendar uma banca. Bancas canceladas não ocupam a sala, e bancas remotas não usam sala.
- **Reagendamento:** muda a banca para `REAGENDADA`; o coordenador confirma o novo horário.
- **Status do TCC:** aprovar a versão `PRE_BANCA` → `APTO_BANCA`; confirmar a banca → `AGENDADO`; cancelar a banca → volta para `APTO_BANCA`; resultado da banca → `APROVADO`, `APROVADO_COM_RESSALVAS` ou `REPROVADO`.
- **Avaliação (RF13 e RF14):** só os titulares (presidente e avaliadores) avaliam, e só bancas confirmadas. Quando o último titular registra a nota, a banca passa para `REALIZADA`, com a média e o resultado.
- **Exclusões bloqueadas:** não é possível excluir sala com bancas, período com TCCs nem professor que orienta TCC ou participa de banca. O JSON Server 0.17 apaga em cascata os registros que apontam para o item excluído (excluir um período apagaria os TCCs dele).
- **Arquivo PDF:** além dos metadados, é gravado o hash SHA-256 do arquivo, calculado no navegador.
- **Componente `Spinner`:** componente a mais, para o feedback de carregamento pedido na seção 5.6 do enunciado.
- **Layout responsivo:** em telas pequenas, o menu lateral fica acima do conteúdo e as tabelas rolam na horizontal.

## Decisões e extensões do MER

- **`exigeCorrecoes` em `avaliacoes`:** campo adicionado ao MER. O RF14 define o resultado `APROVADO_COM_RESSALVAS` quando algum membro exige correções, mas a entidade `AVALIACAO` não tinha onde registrar essa informação.
- **`senha` em vez de `senha_hash`:** a autenticação é simulada, sem criptografia, conforme permitido no enunciado.
- **Arquivos PDF:** o JSON Server não armazena arquivos, então `arquivos` guarda apenas os metadados (nome, tamanho, tipo, versão e data).
- **Co-orientador como suplente:** no TCC 1, o co-orientador aparece como suplente da banca, porque os dados de teste têm apenas 4 professores e cada banca precisa de 4 membros diferentes.

## Campos opcionais: `?` em vez de `| null`

Os campos que podem ficar vazios (co-orientador, sala de uma banca remota, link remoto, nota final e resultado de uma banca ainda não realizada, prazo de correções, data de resposta ao convite e caminho do arquivo) foram tipados nas interfaces como **propriedades opcionais**, com `?`:

```ts
salaId?: number;
notaFinal?: number;
```

A escolha segue o material de TypeScript da disciplina, que recomenda **não usar `null` e `undefined` como tipos explícitos**, por poderem causar confusão ao verificar a ausência de valores, e apresenta o `?` como a forma de declarar que uma propriedade pode ou não estar presente no objeto. O exemplo de model `Banca` do enunciado segue o mesmo padrão (`notaFinal?: number`).

**Consequência no `db.json`:** com `?`, um campo vazio deve ficar **ausente** do registro, e não com valor `null`. Por isso, os campos que estavam como `null` foram removidos:

| Coleção | Registros | Campos removidos |
|---|---|---|
| `tccs` | 2 | `coorientadorId` |
| `arquivos` | 1, 2 e 3 | `caminhoStorage` |
| `bancas` | 1 | `linkRemoto`, `notaFinal`, `resultado`, `prazoCorrecoes` |
| `bancas` | 2 | `linkRemoto`, `prazoCorrecoes` |
| `membrosBanca` | 2, 3 e 4 | `respondidoEm` |

Assim, o que a API devolve corresponde ao que as interfaces descrevem: um campo ausente chega como `undefined`. As interfaces continuam declarando todos os atributos do MER; os campos ausentes são apenas os opcionais.

## Requisitos funcionais

| ID | Requisito | Tipo | Status |
|---|---|---|---|
| RF01 | Login | Obrigatório | ✅ Implementado |
| RF02 | Manter salas | Obrigatório | ✅ Implementado |
| RF03 | Manter períodos letivos | Obrigatório | ✅ Implementado |
| RF04 | Manter professores | Obrigatório | ✅ Implementado |
| RF05 | Cadastrar TCC | Obrigatório | ✅ Implementado |
| RF06 | Enviar PDF | Obrigatório | ✅ Implementado |
| RF07 | Validar arquivo | Obrigatório | ✅ Implementado |
| RF08 | Histórico de versões | Obrigatório | ✅ Implementado |
| RF09 | Aprovar ou rejeitar PDF | Obrigatório | ✅ Implementado |
| RF10 | Solicitar banca | Obrigatório | ✅ Implementado |
| RF11 | Verificar conflito de sala | Obrigatório | ✅ Implementado |
| RF12 | Agenda de bancas | Obrigatório | ✅ Implementado |
| RF13 | Registrar avaliação | Obrigatório | ✅ Implementado |
| RF14 | Calcular resultado | Obrigatório | ✅ Implementado |
| RF15 | Disponibilidade do professor | Bônus | ❌ Não implementado |
| RF16 | Gerar ata | Bônus | ❌ Não implementado |
| RF17 | Notificações | Bônus | ❌ Não implementado |
| RF18 | Painel inicial | Bônus | 🟡 Parcial — indicadores de bancas solicitadas, confirmadas e realizadas na agenda do coordenador e próximo passo no painel do aluno |

## Histórico de versões

| Data | Hora | Commit | O que foi feito |
|---|---|---|---|
| 30/11/2026 | 15:59 | Criação do projeto React + TypeScript com Vite | Projeto criado com o template `react-ts` do Vite, com ESLint. Instalação do Bootstrap, React Router e JSON Server 0.17.4. |
| 30/11/2026 | 16:05 | Importa CSS do Bootstrap no main.tsx | CSS do Bootstrap carregado globalmente no ponto de entrada da aplicação. |
| 01/12/2026 | 01:41 | Adiciona db.json populado e script api do JSON Server | Banco de dados com as 14 coleções do MER e dados de teste (7 usuários, 2 alunos, 4 professores, 5 cursos, 3 salas, 1 período, 2 TCCs, 3 arquivos, 2 bancas, 8 membros e 3 avaliações). Script `npm run api` na porta 3001. |
| 01/12/2026 | 02:10 | Substitui README padrão do Vite pela documentação do projeto | README com descrição do sistema, instruções de execução, usuários de teste, dados do `db.json`, decisões e extensões do MER, lista dos requisitos RF01–RF18 e histórico de versões. |
| 01/12/2026 | 11:35 | Configura strict no tsconfig e remove página de demonstração do Vite | `strict: true` explícito no `tsconfig.app.json`, criação do `vite-env.d.ts` (estrutura obrigatória), remoção dos arquivos de exemplo do template, `lang="pt-BR"` e título BancaTCC no `index.html`. |
| 01/12/2026 | 17:27 | Torna opcionais os campos vazios do db.json seguindo o material de TypeScript | Campos vazios removidos do `db.json` em vez de `null` (13 campos em `tccs`, `arquivos`, `bancas` e `membrosBanca`), para corresponder às propriedades opcionais (`?`) das interfaces. Seção explicativa no README. |
| 01/12/2026 | 17:30 | Cria models com interfaces e tipos de união das 14 entidades do MER | Pasta `src/models/` com uma interface por entidade do MER, tipos de união para os enums, tipos de criação (`Omit`) para as entidades com cadastro e a regra `definirResultado` (RF14). |
| 03/12/2026 | 02:31 | Adiciona regras de nota final, resultado e conflito de horário nos models | `BancaDetalhada` (banca com `tcc`, `sala` e `membrosBanca` via `_expand`/`_embed`), funções `calcularNotaFinal` e `algumMembroExigeCorrecoes` em `Avaliacao.ts` e `horariosSobrepostos` em `Banca.ts`, completando as regras do RF11 e do RF14. Encerra a fase de models. |
| 03/12/2026 | 16:37 | Cria api.ts e services com as funções padrão de acesso ao JSON Server | `api.ts` com a função genérica `request<T>` (porta 3001 e verificação de `resp.ok`) e services com as 5 funções padrão (`listar`, `buscarPorId`, `criar`, `atualizar`, `excluir`) para usuários, professores, períodos, salas, TCCs e bancas. |
| 03/12/2026 | 17:50 | Completa services com buscas específicas e services de alunos, arquivos, membros e avaliações | Novos `alunoService`, `arquivoService`, `membroBancaService` e `avaliacaoService`. Buscas específicas: login por e-mail e senha (RF01), aluno e professor pelo usuário logado, TCCs por aluno e por orientador, histórico de versões ordenado (RF08), bancas por status, por sala (RF11) e por TCC, e bancas detalhadas com `_expand`/`_embed`. Encerra a fase de services. |
| 04/12/2026 | 00:50 | Cria componentes básicos e instala Bootstrap Icons | Pasta `src/components/` com os 12 componentes do PDF (`Button`, `Input`, `Select`, `TextArea`, `FileInput`, `Badge`, `Card`, `Table`, `Modal`, `Alert`, `Navbar` e `Sidebar`) e o `Spinner` (extra, para o feedback de carregamento exigido no PDF). Props tipadas em interfaces, eventos com `ChangeEvent`, validação com `is-invalid`, `Badge` com cor automática por status e `Table` genérica. Instalação e import dos Bootstrap Icons no `main.tsx`. |
| 05/12/2026 | 00:43 | Cria páginas, login e rotas por perfil com os requisitos RF01 a RF14 | Pasta `src/pages/` com as 10 telas (login, painel do aluno, envio do PDF, solicitação de banca, orientandos, minhas bancas, agenda, salas, períodos e professores), `authService` com a sessão no `localStorage`, rotas protegidas por perfil no `App.tsx` com `BrowserRouter` no `main.tsx`, menu lateral responsivo, regra `existeConflitoDeHorario` (RF11) nos models e buscas `listarComUsuario` e `listar` nos services. Exclusão bloqueada para sala, período e professor com vínculos. |
| 05/12/2026 | 01:01 | Restaura dados iniciais do db.json e mantém a aluna sem TCC para demonstração | `db.json` volta aos dados iniciais (sem os dados de teste gravados pelo JSON Server no commit anterior e com a formatação original), mantendo a aluna Larissa Souza (sem TCC) para demonstrar o RF05. |
| 05/12/2026 | 01:04 | Finaliza README com requisitos implementados, telas e regras | README com o status dos requisitos RF01–RF18, as telas e rotas de cada perfil, as regras das telas, a aluna Larissa nos usuários e dados de teste e o Bootstrap Icons nas tecnologias. |
| 05/12/2026 | 16:08 | Adiciona criação de conta no login e cadastro de cursos e alunos pelo coordenador | Tela pública `Cadastro` (link "Criar conta" no login) com escolha do perfil (aluno, professor ou coordenador) e e-mail único; telas `Cursos` e `Alunos` no menu do coordenador, `cursoService`, funções `criar`, `atualizar` e `excluir` no `alunoService` e tipos `NovoCurso` e `NovoAluno`. Com isso, o sistema funciona a partir de um `db.json` vazio. |
| 07/12/2026 | 00:25 | Bloqueia e-mail, SIAPE, matrícula e código de curso repetidos e repete buscas que falham por rede | Campos marcados como UK no MER (`email`, `siape`, `matricula` e `codigo` do curso) passam a ser únicos na criação de conta e nas telas de Professores, Alunos e Cursos, inclusive na edição. O `api.ts` tenta de novo uma vez as buscas que falham por rede (o JSON Server com `--watch` reinicia ao detectar mudança no `db.json`), e a tela de criar conta carrega os cursos só ao abrir. |