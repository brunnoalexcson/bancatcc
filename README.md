# BancaTCC

Sistema de agendamento de bancas de TCC e envio do PDF do trabalho, desenvolvido como projeto da N2 da disciplina **Tecnologia de Construção de Software I** (PUC Goiás).

O aluno cadastra o TCC e envia as versões do PDF, o orientador aprova a versão que vai para a banca, o aluno solicita o agendamento da defesa, o coordenador confirma e, no dia da defesa, cada membro registra sua nota e parecer. O sistema calcula a nota final e o resultado.

## Integrante

- Brunno Alexcson

## Tecnologias

- React (criado com Vite) + TypeScript (`strict`)
- Bootstrap 5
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
| Professor | Carlos Lima | carlos@pucgo.br |
| Professor | Ryan Augusto | ryan@pucgo.br |
| Professor | Cláudio Neto | claudio@pucgo.br |
| Professor (externo – UFG) | Pierluigi Francesco | pierluigi@ufg.br |
| Coordenador | Ana Flávia | anaflavia@pucgo.br |

## Dados de teste (`db.json`)

O banco já vem populado para demonstrar as telas:

- **TCC 1** (Ana Clara): apto para banca, com uma versão do PDF rejeitada (v1) e uma aprovada (v2). Possui uma banca **solicitada**, aguardando confirmação do coordenador.
- **TCC 2** (Bruno Henrique): banca **realizada**, com as avaliações dos três membros titulares registradas e resultado **APROVADO** (nota final 8,5).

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
| RF01 | Login | Obrigatório | ⏳ Pendente |
| RF02 | Manter salas | Obrigatório | ⏳ Pendente |
| RF03 | Manter períodos letivos | Obrigatório | ⏳ Pendente |
| RF04 | Manter professores | Obrigatório | ⏳ Pendente |
| RF05 | Cadastrar TCC | Obrigatório | ⏳ Pendente |
| RF06 | Enviar PDF | Obrigatório | ⏳ Pendente |
| RF07 | Validar arquivo | Obrigatório | ⏳ Pendente |
| RF08 | Histórico de versões | Obrigatório | ⏳ Pendente |
| RF09 | Aprovar ou rejeitar PDF | Obrigatório | ⏳ Pendente |
| RF10 | Solicitar banca | Obrigatório | ⏳ Pendente |
| RF11 | Verificar conflito de sala | Obrigatório | ⏳ Pendente |
| RF12 | Agenda de bancas | Obrigatório | ⏳ Pendente |
| RF13 | Registrar avaliação | Obrigatório | ⏳ Pendente |
| RF14 | Calcular resultado | Obrigatório | ⏳ Pendente |
| RF15 | Disponibilidade do professor | Bônus | ⏳ Pendente |
| RF16 | Gerar ata | Bônus | ⏳ Pendente |
| RF17 | Notificações | Bônus | ⏳ Pendente |
| RF18 | Painel inicial | Bônus | ⏳ Pendente |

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