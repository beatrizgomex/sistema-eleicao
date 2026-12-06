# App Ionic da Simulação de Eleição Eletrônica

## Cadastros

Telas do Chefe da Seção para cadastrar, alterar e excluir eleitores, candidatos e partidos. Usam os endpoints `/eleitores`, `/candidatos` e `/partidos` do back-end. Os selects de partido e de eleição do formulário de candidato também vêm da API (`/partidos` e `/eleicoes`).

### Telas

| Rota | Tela | O que faz |
|---|---|---|
| `/chefe/administracao` | Administração | Dois botões: **Cadastrar** e **Alterar** |
| `/chefe/administracao/cadastrar` | Escolha do tipo | Três botões: **Eleitor**, **Candidato** e **Partido** |
| `/chefe/administracao/cadastrar/:tipo` | Formulário (cadastro) | Cadastra o item. Em eleitor e candidato, a API cria também o usuário de acesso |
| `/chefe/administracao/alterar` | Escolha do tipo | Os mesmos três botões, agora para alterar |
| `/chefe/administracao/alterar/:tipo` | Lista | Lista os itens do tipo, com busca por nome, filtro de cargo (candidatos) e pull-to-refresh |
| `/chefe/administracao/alterar/:tipo/:id` | Formulário (edição) | Mostra os dados cadastrados, permite **Salvar alterações** e **Excluir** |

O parâmetro `:tipo` aceita `eleitor`, `candidato` ou `partido`. Qualquer outro valor volta para a Administração.

### Fluxo

1. O Chefe toca em **Administração** e escolhe **Cadastrar** ou **Alterar**.
2. Em **Cadastrar**, escolhe o tipo e preenche o formulário. Ao confirmar, o app envia `POST` para a API, mostra "cadastrado" e limpa o formulário para o próximo cadastro.
3. Em **Alterar**, escolhe o tipo e a lista carrega com `GET`. A busca e o filtro de cargo trabalham sobre a lista já carregada, e arrastar a tela para baixo recarrega da API.
4. Ao tocar em um item, o formulário abre com os dados (`GET /{tipo}/{id}`). **Salvar alterações** envia `PUT`. **Excluir** pede confirmação e envia `DELETE`.
5. Depois de salvar ou excluir, o app volta para a lista, que recarrega sozinha.

### Campos de cada formulário

| Tipo | Cadastro | Edição |
|---|---|---|
| Eleitor | nome, documento, login e senha | nome e documento |
| Candidato | nome, número, cargo, partido, eleição, login e senha | nome e partido. Número, cargo e eleição aparecem travados |
| Partido | sigla e nome | sigla e nome |

A edição segue o que o back-end aceita: o `PUT` de eleitor não recebe login e senha, e o `PUT` de candidato só altera nome e partido. Se o número, o cargo ou a eleição de um candidato estiverem errados, o caminho é excluir e cadastrar de novo.

### Organização

| Arquivo | Função |
|---|---|
| `core/services/eleitor.service.ts` | CRUD de eleitores |
| `core/services/candidato.service.ts` | CRUD de candidatos, `listarPorCargo(eleicaoId, cargo)` para a votação e a lista de eleições para o select |
| `core/services/partido.service.ts` | CRUD de partidos |
| `core/services/api.service.ts` | Único ponto que usa o `HttpClient` |
| `core/cadastro-tipos.ts` | Tipos de cadastro, textos e descrição dos cargos |
| `core/models/models.ts` | Interfaces dos DTOs de eleitor, candidato, partido e eleição |
| `shared/components/form-campo` | `app-form-campo`: campo de texto com rótulo, dica e erro |
| `shared/components/seletor-cargo` | `app-seletor-cargo`: select do enum de cargos, usado no formulário e no filtro |
| `shared/components/menu-botao` | `app-menu-botao`: card clicável das telas de escolha |
| `pages/chefe/home` | Início do Chefe |
| `pages/chefe/administracao` | Administração, escolha do tipo, lista e formulário |

O formulário de cadastro e o de edição são a mesma tela: a presença do `:id` na rota define o modo.

### Erros tratados

| Situação | Comportamento |
|---|---|
| Campo obrigatório vazio | O campo fica destacado com "Preencha este campo" e nada é enviado |
| Documento de eleitor repetido (409) | A mensagem da API aparece no campo Documento |
| Sigla de partido repetida (409) | A mensagem da API aparece no campo Sigla |
| Login já em uso (409) | A mensagem da API aparece no campo Login |
| Número de candidato repetido no mesmo cargo e eleição (409) | A mensagem da API aparece no campo Número |
| Exclusão não permitida (409) | A mensagem da API aparece no rodapé. Exemplos: candidato que já recebeu votos, candidato com a eleição aberta, partido com candidatos, eleitor que já votou |
| Sem partido ou sem eleição cadastrados | O formulário de candidato avisa para cadastrar antes e oferece o atalho para o partido |
| Lista vazia | Aviso com botão para cadastrar o primeiro item |
| Busca ou filtro sem resultado | Aviso com botão para limpar os filtros |
| Item não encontrado (404) | Mensagem da API |
| Falha de comunicação com a API | "Não foi possível conectar ao servidor", com botão **Tentar de novo** nas listas |
| Sessão expirada (401) ou sem permissão (403) | Volta ao login ou avisa que não há permissão |
| Clique duplo em Salvar ou Excluir | Os botões ficam desabilitados enquanto a requisição está em andamento |
| Exclusão por engano | O app pede confirmação antes de enviar o `DELETE` |

Todos os erros HTTP passam pelo `errorInterceptor`, que entrega para a tela um objeto `{ status, mensagem }` com a mensagem pronta para exibir.


## Votação

Telas do eleitor para votar, ver a prévia e receber o comprovante. Usam a urna do back-end (`/urna`).

### Telas

| Rota | Tela | O que faz |
| --- | --- | --- |
| `/eleitor/home` | Home do eleitor | Mostra a eleição e a situação. Só libera o botão Votar com a eleição `ABERTA` e se o eleitor ainda não votou |
| `/eleitor/votacao` | Votação | Um cargo por vez: cards dos candidatos (número, nome e partido) e as opções Branco e Nulo |
| `/eleitor/previa` | Prévia | Mostra o que a API devolveu em `POST /urna/previa` e tem os botões Corrigir e Confirmar |
| `/eleitor/comprovante` | Comprovante | Mostra o código de autenticação e o horário, sem o conteúdo do voto |

### Fluxo

1. A home busca as eleições (`GET /eleicoes`) e confere se o eleitor já votou (`GET /urna/comprovante`).
2. A votação carrega a cédula (`GET /urna/cedula`) e guarda uma escolha por cargo no `VotoService`.
3. Com todos os cargos escolhidos, o botão Revisar voto leva para a prévia, que confere a cédula no back sem gravar nada.
4. Confirmar envia a cédula inteira em `POST /urna/votos` e abre o comprovante.

O eleitor nunca vai no corpo da requisição: o back-end descobre quem vota pelo token.

### Organização

| Arquivo | Função |
| --- | --- |
| `core/services/voto.service.ts` | Chamadas da urna e a cédula em andamento |
| `core/models/votacao.ts` | Interfaces da eleição, da cédula, da prévia e do comprovante |
| `shared/components/candidato-card` | Card com número, nome e partido do candidato |
| `shared/components/seletor-voto` | Lista de candidatos de um cargo mais as opções Branco e Nulo |
| `pages/eleitor/*` | As quatro telas acima |

### Erros tratados

| Situação | Comportamento |
| --- | --- |
| Eleição agendada ou encerrada | A home bloqueia o voto e explica o motivo |
| Eleição fechada no meio do voto | A prévia ou a confirmação mostram a mensagem da API |
| Voto repetido (409) | "Você já votou nesta eleição" e a home passa a mostrar o comprovante |
| Cédula ou candidato inválido (400 e 404) | Mensagem da API com a opção de corrigir |
| Falha de rede ao confirmar | Antes de mostrar o erro, o app confere se o voto entrou; se entrou, abre o comprovante, se não, deixa tentar de novo sem duplicar |
| Clique duplo em Confirmar | O botão fica desabilitado enquanto a requisição está em andamento |
