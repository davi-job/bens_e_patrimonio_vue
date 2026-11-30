# Nexum · Gestão de Bens e Patrimônio (Vue + Tailwind)

Interface do projeto integrador **Nexum · Gestão de Bens e Patrimônio** recriada com Vue 3 e
Tailwind CSS para a disciplina de Frameworks.

É só o front-end. Os dados são de exemplo e ficam em `src/dados.js`. O que você cadastra (um bem
novo, uma entrada de material, uma mudança de situação) aparece nas outras telas na hora, mas some
quando a página é recarregada.

## Telas

| Tela                | Rota               | O que mostra                                                   |
| ------------------- | ------------------ | -------------------------------------------------------------- |
| Login               | `/login`           | Entrada no sistema                                             |
| Início              | `/inicio`          | Indicadores, gráficos, pendências, atividade recente e alertas |
| Bens                | `/bens`            | Lista de bens com busca e filtros                              |
| Ficha do bem        | `/bens/:numero`    | Dados, aquisição, etiqueta com QR code e histórico             |
| Entrada de bem      | `/bens/nova`       | Assistente em 4 etapas que gera o número de patrimônio         |
| Estoque             | `/estoque`         | Saldo por item e almoxarifado, com lotes e validades           |
| Alertas de estoque  | `/estoque/alertas` | Itens abaixo do mínimo e lotes vencendo ou vencidos            |
| Entrada de material | `/estoque/entrada` | Compra ou doação com vários itens                              |

## Acesso de demonstração

- Usuário `diretoria`, senha `demo-nexum-2026` (Administrador)
- Usuário `almoxarifado`, senha `demo-nexum-2026` (Almoxarifado)

## Como rodar

Precisa do Node.js 20.19 ou mais novo (o projeto foi feito com o Node 24).

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando           | O que faz                                 |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Sobe o projeto com recarregamento na hora |
| `npm run build`   | Gera a versão final na pasta `dist/`      |
| `npm run preview` | Abre a versão final gerada pela build     |

## Tecnologias

- [Vue 3](https://vuejs.org/) com `<script setup>`
- [Vue Router](https://router.vuejs.org/) com histórico em hash
- [Tailwind CSS v4](https://tailwindcss.com/), com as cores e fontes do projeto no `@theme` do
  `src/style.css`
- [Vite](https://vite.dev/)
- [qrcode](https://www.npmjs.com/package/qrcode) para o QR code da etiqueta

## Onde fica cada coisa

```
src/
├── main.js          cria o app e liga o roteador
├── App.vue          layout: menu lateral, barra do topo e a tela atual
├── router.js        rotas e proteção das telas que pedem login
├── style.css        Tailwind, fontes, cores do tema e classes de botão e campo
├── loja.js          estado compartilhado (usuário, bens, estoque) e as ações
├── dados.js         dados de exemplo
├── formatar.js      formatação de dinheiro, datas e quantidades
├── assets/          logo e fontes
├── components/      componentes usados em várias telas e, nas pastas, os de cada tela
└── views/           uma tela por arquivo
```

As fontes (Instrument Sans, Instrument Serif e JetBrains Mono) estão na pasta `src/assets/fonts/`.
