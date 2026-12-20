# front-dashboard

Dashboard do Switchboard, em React + Vite. O navegador fala só com este endereço: o nginx da imagem entrega as telas e repassa `/api` e `/auth` ao `bff-dashboard`. Assim o cookie de sessão fica na mesma origem, e nenhum token chega ao navegador.

## Telas

| Endereço | Tela |
|---|---|
| `/login` | entrada com nome de usuário e senha |
| `/` | confirmação do login, com a opção de sair |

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

## Estrutura

```
src/
├── api/         # chamadas ao BFF
├── components/  # peças usadas em mais de uma tela, uma pasta para cada
├── pages/       # uma pasta por tela, com a rota e o componente
├── styles/      # cores e fontes do tema
└── routes.tsx
```

## No cluster

As variáveis ficam em `k8s/<ambiente>.env` e são publicadas junto com a imagem. Para mudar só um valor, use um commit `fix` ou `feat`; os outros tipos não geram versão.
