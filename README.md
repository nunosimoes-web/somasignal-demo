# SomaSignal demo

Demonstração pública de um mapa da dor, em português de Portugal: https://nunosimoes-web.github.io/somasignal-demo/

A pessoa escolhe uma zona do corpo e conta em que momentos dói. A demo mostra primeiro os sinais de alerta a excluir (112 e SNS 24), depois perguntas para observar, um passo curto com a dor medida antes e depois, e um resumo em texto para levar a uma consulta.

- É exploratória: não faz diagnósticos, não dá causas e não substitui um profissional de saúde.
- Os sinais de alerta foram adaptados de páginas públicas do NHS e ainda não foram revistos por um clínico em Portugal.
- Funciona toda no navegador: não há conta, servidor nem analítica. O registo opcional fica em `localStorage`.
- Contacto para clínicos, clínicas e investidores: somasignal@cognixhub.com

## Docs

- [Auditoria de conversão](docs/AUDITORIA-conversao.md) — linha de base, o que mudou e portões.
- [Benchmark](docs/BENCHMARK-conversao.md) — Curable, Pathways, Bearable, Ada, Manage My Pain e Symptomate, com fontes.
- [Roadmap de conversão](docs/ROADMAP-conversao.md) — próximas 10 melhorias priorizadas.

## Local development

```bash
npm install
npm run dev
```

## Checks

```bash
npm run lint
npm test          # vitest (unit)
npm run build
npm run test:e2e  # Playwright desktop + mobile, with axe accessibility checks
npm run check     # all of the above
```

## Deploy

GitHub Pages deploys from `.github/workflows/deploy.yml` on pushes to `main`.
