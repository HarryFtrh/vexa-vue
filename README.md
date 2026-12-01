# Vexa Dashboard — Vue 3 (Starter Kit)

![CI](https://github.com/HarryFtrh/vexa-vue/actions/workflows/ci.yml/badge.svg)
![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vuedotjs&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Clean **Starter Kit** branch of **Vexa Vue 3** — all 48 reusable UI components, Theme Studio (Light / Dark / Semi-Dark + View Transitions + Dynamic Font Switcher), TanStack Table v9, Floating UI, AutoAnimate, Focus Trap, Command Palette (`⌘K`), and Zod v4 Login validation included, with all demo pages stripped out so you can start building immediately.

> Want the full 30+ page showcase? Switch to the [`main`](https://github.com/HarryFtrh/vexa-vue) branch.
> Looking for Svelte 5 Starter Kit? Check out [`Vexa-Svelte` (`starter`)](https://github.com/HarryFtrh/Vexa-Svelte/tree/starter).

## Quick Start

```bash
git clone -b starter https://github.com/HarryFtrh/vexa-vue.git my-app
cd my-app
npm install
npm run dev
```

## Included Pages

- `/dashboard` — Clean starter dashboard canvas
- `/settings` — Theme & Appearance Studio
- `/auth/login` — Sign-in page with inline Zod v4 validation
- `/*` — 404 Not Found page

## Scripts

- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run build` — Production build to `dist/`
- `npm run check:all` — Run Prettier check, ESLint, `vue-tsc`, and Vitest
