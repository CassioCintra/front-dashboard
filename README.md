# front-dashboard

Dashboard do Switchboard, em React + Vite. O navegador fala só com este endereço: o nginx da imagem entrega as telas e repassa `/api` e `/auth` ao `bff-dashboard`. Assim o cookie de sessão fica na mesma origem, e nenhum token chega ao navegador.

## Telas

| Endereço | Tela |
|---|---|
| `/login` | entrada com e-mail ou nome de usuário |
| `/register` | cadastro, que já entra com a conta nova |
| `/invites#{token}` | convite recebido por e-mail: mostra quem convidou, o workspace e o papel. Logado com o e-mail do convite, aceita com um clique; sem sessão, "Entrar e aceitar" ou "Criar conta e aceitar" aceitam logo depois do login ou do cadastro (o cadastro já vem com o e-mail do convite). Mostra também convite vencido ou que não vale mais. O token fica depois do `#`, que não vai ao servidor, e só na aba enquanto a pessoa entra |
| `/` | abre o último workspace usado, leva à escolha ou, sem nenhum, à criação |
| `/workspaces` | escolha do workspace |
| `/workspaces/new` | criação de um workspace |
| `/workspaces/{id}` | flags do workspace: filtrar, buscar e ligar ou desligar por ambiente |
| `/workspaces/{id}/flags/new` | criação de uma flag |
| `/workspaces/{id}/flags/by-name/{nome}` | detalhes da flag, com `/edit` para editar e `/delete` para apagar |
| `/workspaces/{id}/settings/members` | membros e seus papéis; `/{userId}/remove` remove (ADMIN) |
| `/workspaces/{id}/settings/invites` | convites aguardando aceite (ADMIN): `/new` convida |
| `/workspaces/{id}/settings/permissions` | o que cada papel pode fazer |
| `/workspaces/{id}/settings/applications` | aplicações que leem as flags (ADMIN): `/new` cria e mostra o secret uma única vez, `/{applicationId}/renew` gera outro e `/{applicationId}/revoke` revoga |

Sem sessão, qualquer endereço leva ao login. As cores seguem o tema claro ou escuro do sistema.

## Rodando localmente

Precisa do Node 26 e de um BFF no ar.

```bash
npm install
cp .env.example .env
npm run dev
```

O dashboard abre em `http://localhost:5173`. O `.env` tem duas variáveis:

- `BFF_URL`: o BFF usado em desenvolvimento.
- `PUBLIC_URL`: o endereço do dashboard que esse BFF aceita, igual ao `PUBLIC_URL` dele.

`npm run verify` confere formatação, lint, tipos, testes e build.

## Testes no navegador

`npm run e2e` abre o dashboard no Chromium com um BFF falso, sem cluster. Na primeira vez, baixe o navegador com `npx playwright install chromium`.

`npm run e2e:prod` roda `e2e-prod/` contra prod (`http://app.switchboard.io`, ou `PROD_URL`), com a conta de teste `playwright`: entra, abre o workspace `playwright` (cria na primeira vez), cria uma flag `smoke-<hora>`, liga em development, recarrega, apaga, convida e revoga um endereço `smoke-<hora>@example.com` e sai. Sobras de execuções que falharam são apagadas no começo. Usuário e senha ficam em `.env.prod`, fora do git:

```
PROD_URL=http://app.switchboard.io
PROD_USERNAME=playwright
PROD_PASSWORD=<senha>
```

O BFF falso (`e2e/support/fake-bff-server.ts`) roda na porta 4010 com as mesmas respostas dos testes do Vitest (`test/support/fake-bff.ts`), e o Vite, na porta 5174, repassa `/api` e `/auth` para ele, como faz com o BFF de verdade. Ele recusa escrita sem a `Origin` do dashboard. Os testes rodam um de cada vez, porque o BFF falso guarda um único estado, apagado antes de cada teste. Falhas deixam o rastro em `test-results/` (`npx playwright show-trace`).

## Estrutura

```
src/
├── api/         # chamadas ao BFF
├── components/  # peças usadas em mais de uma tela, uma pasta para cada
├── forms/       # formulário das telas de acesso e mensagens de recusa
├── pages/       # uma pasta por tela, com a rota e o componente
├── styles/      # cores e fontes do tema
└── routes.tsx
```

## No cluster

As variáveis ficam em `k8s/<ambiente>.env`. Para mudar só um valor, faça o merge na `main` com um commit `chore` (não gera versão) e rode o job `deploy` do Jenkins com o serviço e a versão em branco. Todo deploy, automático ou manual, usa as variáveis da `main` daquele momento.
