# App Ionic da Simulação de Eleição Eletrônica

Aplicativo móvel da Simulação de Eleição Eletrônica. O Chefe da Seção gerencia a eleição e os cadastros, eleitores e candidatos votam, e todos acompanham a apuração. Os dados vêm da API REST do back-end (pasta `sistema/`).

## Tecnologias

| Tecnologia | Uso no app |
|---|---|
| Ionic 9 + Angular 22 | Telas e componentes, todos `standalone`, com signals e o novo controle de fluxo (`@if`, `@for`) |
| Angular Router | Navegação, rotas com carregamento sob demanda (`loadComponent`) e guards por perfil |
| `HttpClient` + interceptors | Chamadas à API, token JWT em toda requisição e tratamento padronizado de erros |
| Capacitor 9 | Geração do APK Android e `@capacitor/preferences` para guardar o token no aparelho |
| RxJS | Requisições assíncronas |
| Vitest | Testes unitários (`ng test`) |
| ESLint + Prettier | Padrão de código (`npm run lint`) |

## Estrutura do projeto

```
src/
├── environments/            # URL da API por ambiente e o modo dev
├── app/
│   ├── app.routes.ts        # Todas as rotas, agrupadas por perfil
│   ├── core/                # Regras do app, sem tela
│   │   ├── auth/            # Leitura do token JWT
│   │   ├── guards/          # authGuard, perfilGuard e visitanteGuard
│   │   ├── interceptors/    # Token, headers do modo dev e tratamento de erros
│   │   ├── models/          # Interfaces dos DTOs da API
│   │   ├── navegacao/       # Home e menu de cada perfil
│   │   ├── services/        # Comunicação com a API (um serviço por recurso)
│   │   └── enums.ts         # Perfil, Cargo, SituacaoEleicao, Turno e TipoVoto
│   ├── pages/               # Telas, separadas por perfil
│   │   ├── auth/login
│   │   ├── chefe/           # Início, eleições e administração dos cadastros
│   │   ├── eleitor/         # Home, votação, prévia e comprovante
│   │   ├── candidato/       # Início do candidato
│   │   ├── apuracao/        # Parcial e resultado
│   │   └── sobre/           # Integrantes do grupo
│   └── shared/components/   # Componentes reutilizáveis
└── theme/ e global.scss     # Estilos globais
```

- Só o `ApiService` (e o `VotoService`) usam o `HttpClient`; as telas chamam os serviços, nunca a API direto.
- Cada tela é um componente `standalone` carregado só quando a rota é aberta.

## Como rodar

Pré-requisitos: Node.js 24 (o Capacitor 9 pede Node 24 ou mais novo; o Angular roda a partir do 22.22) e o back-end no ar em `http://localhost:8080` (veja `sistema/README.md`).

```bash
cd frontend
npm install
npm start
```

O app abre em `http://localhost:4200`. No navegador, o `proxy.conf.js` encaminha `/api/*` para o back em `localhost:8080`, então não é preciso configurar CORS.

Para entrar, use o Chefe criado na primeira subida do back (login `chefe` e a senha definida em `CHEFE_SENHA`). Eleitores e candidatos entram com o login e a senha cadastrados pelo Chefe.

| Comando | O que faz |
|---|---|
| `npm start` | Sobe o app em modo de desenvolvimento, com recarga automática |
| `npm run build` | Gera a versão de produção em `www/` |
| `npm run test:unit` | Roda os testes unitários |
| `npm run lint` | Confere o padrão de código |

### Modo de desenvolvimento (testar sem login)

No `npm start` vale o `environment.development.ts`, que liga o `modoDev`. Nesse modo:

- toda requisição leva os headers `X-Usuario-Id` e `X-Perfil` com o usuário da sessão, que é como o back no perfil `dev` identifica quem está chamando;
- a tela de login mostra, recolhido no rodapé, o atalho **Entrar sem login**: escolha o perfil e o id do usuário e o app abre direto na home daquele perfil.

O atalho só funciona com o back rodando no perfil `dev` (`./mvnw spring-boot:run -Dspring-boot.run.profiles=dev`), porque não existe token. No build de produção e no APK o `modoDev` fica desligado e o acesso é sempre pelo login.

## Como gerar o APK

Pré-requisitos: Android Studio (com o Android SDK) e o JDK 21.

1. Em `src/environments/environment.prod.ts`, troque `apiUrl` pelo IP da máquina que roda o back (no Windows, `ipconfig` > IPv4), por exemplo `http://192.168.0.15:8080`. O celular e o computador precisam estar na mesma rede Wi-Fi.
2. Só na primeira vez: defina `appId` (ex.: `br.com.eleicao.app`) e `appName` (ex.: `Eleição Eletrônica`) em `capacitor.config.ts` e crie o projeto Android. O `appId` não muda depois que a pasta `android/` existe.

   ```bash
   npx cap add android
   ```

3. A cada versão nova, gere o build de produção e copie para o projeto Android:

   ```bash
   npm run build
   npx cap sync android
   ```

4. Gere o APK pelo Android Studio (`npx cap open android` e depois **Build > Build App Bundle(s) / APK(s) > Build APK(s)**) ou pelo terminal:

   ```bash
   cd android
   ./gradlew assembleDebug
   ```

   O arquivo sai em `android/app/build/outputs/apk/debug/app-debug.apk`.

Cuidados de rede no aparelho:

- A API é HTTP (sem HTTPS). O Android bloqueia HTTP por padrão, então o `capacitor.config.ts` liga `server.cleartext`, e o `npx cap sync android` gera o `res/xml/network_security_config.xml` que libera o tráfego sem criptografia.
- O app instalado não usa o `proxy.conf.js`. Como o back não configura CORS, o `capacitor.config.ts` liga `plugins.CapacitorHttp.enabled`, e as chamadas saem pelo HTTP nativo do Capacitor.
- Depois de instalar ou atualizar um plugin do Capacitor (por exemplo, `@capacitor/preferences`, que guarda o token), rode `npx cap sync android` e faça commit dos arquivos que mudarem em `android/`. Sem isso o plugin não entra no APK e a chamada falha no aparelho.
- O firewall do computador precisa aceitar conexões na porta 8080.

## Autenticação e navegação

Login, sessão, proteção das rotas por perfil, menu e as peças comuns a todas as telas.

### Telas

| Rota | Tela | O que faz |
|---|---|---|
| `/login` | Login | Login e senha com validação, carregando e mensagem de erro. Leva cada perfil para a sua home |
| `/sobre` | Sobre | Nome dos integrantes do grupo e as tecnologias. Pública, abre pelo login e pelo menu |
| `/candidato/home` | Início do Candidato | Situação da eleição e atalhos para votar, ver a parcial e o resultado |

### Fluxo do login

1. A tela envia `POST /auth/login` com `{ login, senha }`.
2. O `AuthService` guarda o token no Capacitor Preferences e lê do próprio token o `id`, o `login` (`sub`), o `perfil` e a expiração (`exp`).
3. O app vai para a home do perfil: Chefe em `/chefe/home`, Eleitor em `/eleitor/home` e Candidato em `/candidato/home`. Se o usuário tinha tentado abrir outra tela antes de entrar, volta para ela.
4. A sessão continua depois de fechar o app, até o token vencer. Ao abrir de novo, quem tem sessão válida vai direto para a sua home.
5. **Sair** (no menu) pede confirmação, apaga o token e volta para o login.

O app só lê o token para montar as telas. Quem confere a assinatura é o back, a cada requisição: um token alterado no aparelho recebe 401 e o app volta para o login.

### Navegação e perfis

As rotas ficam em `app.routes.ts`, em grupos. Cada grupo diz quais perfis podem entrar com `data: { perfis: [...] }` e usa `canActivateChild: [authGuard, perfilGuard]`, então a conferência acontece em toda navegação para dentro do grupo.

| Grupo | Perfis |
|---|---|
| `/login`, `/sobre` | Públicas |
| `/chefe/*` | `CHEFE` |
| `/eleitor/*` | `ELEITOR` e `CANDIDATO` (o candidato também vota com a própria conta) |
| `/candidato/*` | `CANDIDATO` |
| `/apuracao/*` | `CHEFE`, `ELEITOR` e `CANDIDATO` (o filtro do cargo do candidato é feito pelo back) |

| Guard | O que faz |
|---|---|
| `authGuard` | Exige login. Sem sessão, ou com o token vencido, manda para `/login?voltarPara=<tela pedida>` |
| `perfilGuard` | Exige um dos perfis de `data.perfis`. Outro perfil volta para a própria home com o aviso "Essa tela não está disponível para o seu perfil" |
| `visitanteGuard` | No `/login`, quem já está logado vai direto para a sua home |

O `LayoutComponent` (`app-layout`) envolve todas as telas com o menu lateral e as abas de baixo, montados conforme o perfil logado (`core/navegacao/perfis.ts`). As abas mostram as telas principais do perfil e a aba **Menu** abre o menu completo, com o usuário logado, todas as opções do perfil, **Sobre** e **Sair**. No login, menu e abas ficam escondidos.

| Perfil | Opções do menu |
|---|---|
| Chefe | Início, Eleições, Cadastros, Parcial e Resultado |
| Eleitor | Votação, Parcial e Resultado |
| Candidato | Início, Votar, Parcial e Resultado |

Para uma tela nova aparecer no menu, basta acrescentar o item em `MENU_POR_PERFIL` e a rota no grupo certo de `app.routes.ts`.

### Interceptors

Registrados em `main.ts`, nesta ordem:

| Interceptor | O que faz |
|---|---|
| `authInterceptor` | Coloca `Authorization: Bearer <token>` em toda requisição para a API (menos no próprio login e em endereços de fora) |
| `devInterceptor` | Só no modo dev: coloca `X-Usuario-Id` e `X-Perfil` com o usuário da sessão |
| `errorInterceptor` | Transforma qualquer erro HTTP em `{ status, mensagem }`, com a mensagem pronta para a tela |

O `errorInterceptor` também avisa os erros que nenhuma tela resolve sozinha:

| Situação | Comportamento |
|---|---|
| Sem conexão com o servidor | Toast "Não foi possível conectar ao servidor. Confira a rede e se o back-end está no ar." |
| 401 fora do login (token vencido ou inválido) | Limpa a sessão, avisa "Sua sessão expirou. Entre de novo." e volta para o login, guardando a tela atual |
| 403 | Toast com a mensagem da API (ou "Você não tem permissão para fazer isso.") |
| 5xx | Toast "O servidor teve um problema ao responder. Tente de novo em instantes." |
| 400, 404 e 409 | Sem toast: a tela mostra a mensagem da API perto do campo ou da ação |

Uma tela que já mostra o erro e não quer o toast (por exemplo, numa atualização automática) pode marcar a requisição com o contexto `SEM_AVISO_DE_ERRO`. Além de `status` e `mensagem`, o erro mantém o corpo original da API em `error`.

### Erros tratados no login

| Situação | Comportamento |
|---|---|
| Login ou senha vazios | Os campos ficam destacados e nada é enviado |
| Login ou senha errados (401) | "Login ou senha inválidos", e só a senha é apagada |
| Cinco tentativas erradas seguidas (429) | "Muitas tentativas seguidas. Por segurança, o acesso foi bloqueado por um tempo. Tente novamente mais tarde." |
| Falha de rede | "Não foi possível conectar ao servidor. Confira a rede e se o back-end está no ar." |
| Clique duplo em Entrar | O botão fica desabilitado e mostra "Entrando..." até a API responder |

### Componentes compartilhados

| Componente | Uso |
|---|---|
| `app-layout` | Moldura comum: menu lateral, área das telas e abas, por perfil |
| `app-loading` | Spinner centralizado com frase: `<app-loading mensagem="Carregando eleições..." />` |
| `app-erro` | Ícone, mensagem e botão **Tentar de novo**: `<app-erro [mensagem]="erro.mensagem" [status]="erro.status" (tentarDeNovo)="carregar()" />` |
| `app-lista-vazia` | Aviso de dados não encontrados, com botão opcional: `<app-lista-vazia titulo="Nenhum candidato" textoBotao="Cadastrar" (acao)="irCadastrar()" />` |

### Organização

| Arquivo | Função |
|---|---|
| `core/services/auth.service.ts` | Login, logout, sessão no Capacitor Preferences e `usuarioAtual` |
| `core/services/notificacao.service.ts` | Toasts e alertas com o mesmo visual no app todo |
| `core/auth/jwt.ts` | Lê `id`, `login`, `perfil` e expiração do token |
| `core/guards/*.guard.ts` | `authGuard`, `perfilGuard` e `visitanteGuard` |
| `core/interceptors/*.interceptor.ts` | Token, headers do modo dev e tratamento de erros |
| `core/navegacao/perfis.ts` | Home, nome e menu de cada perfil |
| `core/models/auth.ts` | Interfaces do login e do usuário logado |
| `shared/components/layout`, `loading`, `erro`, `lista-vazia` | Componentes compartilhados |
| `pages/auth/login`, `pages/sobre/integrantes`, `pages/candidato/home` | Telas desta parte |

### Testes

São 62 testes unitários nesta parte: leitura do token, `AuthService` (login, logout, sessão salva, token vencido, 401 e modo dev), guards (com o roteador de verdade e conferindo os grupos do `app.routes.ts`), interceptors (token, headers de dev e cada tipo de erro), os quatro componentes compartilhados e as telas de login, Sobre e início do Candidato.

```bash
npm run test:unit
```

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


## Eleição: telas, serviços e regras

Tela do Chefe da Seção para consultar, cadastrar, alterar, abrir e encerrar eleições. Utiliza os endpoints `/eleicoes` do back-end, com os dados obtidos diretamente da API.

### Telas

| Rota | Tela | O que faz |
|---|---|---|
| `/chefe/eleicao` | Gerenciamento de eleições | Lista as eleições cadastradas, mostrando data, turno, horários e situação |
| `/chefe/eleicao` | Formulário de cadastro | Permite cadastrar uma nova eleição |
| `/chefe/eleicao` | Formulário de edição | Permite alterar os dados de uma eleição agendada |

Os formulários de cadastro e edição utilizam o mesmo componente dentro da página de gerenciamento.

### Fluxo

1. O Chefe acessa a opção **Como está a eleição?** na tela inicial.
2. A página carrega as eleições cadastradas através de `GET /eleicoes`.
3. Ao selecionar **Nova eleição**, o formulário permite informar a data, o turno e os horários de abertura e encerramento. O cadastro envia `POST /eleicoes`.
4. Ao selecionar **Editar**, o formulário carrega os dados da eleição selecionada e envia as alterações através de `PUT /eleicoes/{id}`.
5. O botão **Abrir eleição** solicita confirmação e envia `PATCH /eleicoes/{id}/abrir`.
6. O botão **Encerrar eleição** solicita confirmação e envia `PATCH /eleicoes/{id}/encerrar`.
7. Após uma operação bem-sucedida, a lista é atualizada com os dados da API.

### Regras de negócio

| Situação | Cor do selo | Editar | Abrir | Encerrar |
|---|---|---|---|---|
| `AGENDADA` | Amarelo | Sim | Sim | Não |
| `ABERTA` | Verde | Não | Não | Sim |
| `ENCERRADA` | Cinza | Não | Não | Não |

O ciclo de vida da eleição segue a ordem `AGENDADA → ABERTA → ENCERRADA`.

Todos os campos do formulário são obrigatórios. O horário de encerramento deve ser posterior ao horário de abertura. A abertura só é permitida dentro da data e dos horários cadastrados, conforme a validação do back-end.

Uma eleição encerrada não pode ser reaberta.

### Endpoints utilizados

| Método | Endpoint | Função |
|---|---|---|
| GET | `/eleicoes` | Listar eleições |
| GET | `/eleicoes/{id}` | Consultar uma eleição pelo ID |
| POST | `/eleicoes` | Cadastrar eleição |
| PUT | `/eleicoes/{id}` | Alterar eleição agendada |
| PATCH | `/eleicoes/{id}/abrir` | Abrir eleição |
| PATCH | `/eleicoes/{id}/encerrar` | Encerrar eleição |

### Organização

| Arquivo | Função |
|---|---|
| `core/services/eleicao.service.ts` | Comunicação com a API de eleições através do `ApiService` |
| `core/models/models.ts` | Interface com os dados da eleição |
| `core/enums.ts` | Enums de situação e turno da eleição |
| `pages/chefe/eleicao` | Página de gerenciamento das eleições |
| `pages/chefe/eleicao/formulario` | Componente reutilizável para cadastro e edição |
| `shared/components/selo-situacao` | Componente `app-selo-situacao`, responsável por exibir a situação da eleição com a cor correspondente |

O `EleicaoService` também disponibiliza o método `eleicaoAtual()`, que consulta as eleições e retorna a primeira encontrada com situação `ABERTA`, ou `null` caso nenhuma esteja aberta. Esse método pode ser utilizado pelos demais módulos do aplicativo.

Caso existam várias eleições abertas, o método retorna a primeira da lista recebida da API. A definição de uma eleição ativa única depende das regras do back-end e da integração entre os módulos.

### Erros tratados

| Situação | Comportamento |
|---|---|
| Campos obrigatórios vazios | Exibe uma mensagem e impede o envio |
| Data ou horário inválido | Exibe uma mensagem de validação |
| Encerramento anterior ou igual à abertura | Impede o cadastro ou a alteração e informa o erro |
| Abertura fora do horário permitido (409) | Exibe a mensagem retornada pela API |
| Transição de situação não permitida (409) | Exibe a mensagem retornada pela API |
| Falha de comunicação com a API | Exibe uma mensagem de erro e permite tentar novamente na listagem |
| Lista vazia | Informa que não existem eleições cadastradas |
| Clique duplo durante uma operação | Bloqueia novas operações enquanto a requisição está em andamento |
| Abertura ou encerramento por engano | Solicita confirmação antes de enviar a requisição |

### Testes

Foram implementados 49 testes unitários para o módulo de eleições.

| Arquivo de teste | Quantidade |
|---|---:|
| `eleicao.service.spec.ts` | 11 |
| `eleicao.page.spec.ts` | 20 |
| `formulario-eleicao.component.spec.ts` | 12 |
| `selo-situacao.component.spec.ts` | 6 |
| **Total** | **49** |

Os testes verificam as requisições HTTP, a listagem, o cadastro, a edição, as validações do formulário, as confirmações de abertura e encerramento, o tratamento de erros e a atualização dos selos de situação.

Também foram realizados testes práticos com o aplicativo integrado ao Spring Boot e ao MySQL no ambiente de desenvolvimento, incluindo a confirmação do retorno HTTP 409 ao tentar abrir uma eleição fora do período permitido.

Para executar os testes unitários:

```bash
npm run test:unit
```

Para compilar o aplicativo:

```bash
npm run build
```

Na validação realizada, os 49 testes do módulo e os 61 testes do projeto completo passaram com sucesso. A integração com a autenticação definitiva e as permissões dos perfis deve ser validada em conjunto com os demais módulos.