# App Ionic da Simulação de Eleição Eletrônica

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
