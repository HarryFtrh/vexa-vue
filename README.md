# Vexa Dashboard — Vue 3 (Starter Kit)

![CI](https://github.com/HarryFtrh/vexa-vue/actions/workflows/ci.yml/badge.svg)
![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vuedotjs&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Clean, lean **Starter Kit** branch of **Vexa Vue 3** — includes all **48 reusable UI components**, Theme Studio (Light / Dark / Semi-Dark + View Transitions + Dynamic Font Switcher), TanStack Table v9, Floating UI, AutoAnimate, Focus Trap, Command Palette (`⌘K`), Dual-Mode SDK, and Zod v4 Login validation, with all demo pages and demo datasets stripped out so you can start building immediately.

> Want the full 30+ page showcase? Switch to the [`main`](https://github.com/HarryFtrh/vexa-vue) branch.
> Looking for Svelte 5 Starter Kit? Check out [`Vexa-Svelte` (`starter`)](https://github.com/HarryFtrh/Vexa-Svelte/tree/starter).

---

## Quick Start

```bash
git clone -b starter https://github.com/HarryFtrh/vexa-vue.git my-app
cd my-app
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Leave `VITE_API_BASE_URL` empty in `.env` for mock mode, or point it to your REST API.

---

## Included Pages

- `/dashboard` — Clean starter dashboard canvas
- `/settings` — Theme & Appearance Studio
- `/auth/login` — Sign-in page with inline Zod v4 validation
- `/*` — 404 Not Found page

---

## Project Structure

```text
src/
├── styles/              # Modular CSS: tokens.css, components.css, motion.css, main.css
├── components/
│   ├── layout/          # SidebarNav, CommandPalette, ThemePopover, TopbarMenus, TenantSwitcher
│   └── ui/              # 48 reusable UI components (primitives, navigation, overlays, widgets, shells)
├── composables/         # useTheme, useToast, useDialog, useTenant, useAbility
├── data/                # navigation.ts, types.ts, starter-seed.ts (minimal seed)
├── layouts/             # DashboardLayout
├── router/              # Clean starter routes
├── sdk/                 # Dual-mode API client (client.ts, enterprise.ts), RBAC ability, export, schemas
├── utils/               # theme.ts, i18n.ts (+ i18n/dictionary & lexicon), echarts, floating, focusTrap, validation
└── views/               # DashboardView, SettingsView, auth/LoginView, errors/NotFoundView
```

---

## Available Scripts

| Command             | Description                                                     |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | Start Vite dev server on `http://localhost:5173`                |
| `npm run build`     | Production build to `dist/`                                     |
| `npm run preview`   | Preview production build on `http://localhost:4173`             |
| `npm run check:all` | Run `format:check`, `lint`, `typecheck`, and `test` in one pass |

---

## Keyboard Shortcuts

| Shortcut        | Action                                       |
| --------------- | -------------------------------------------- |
| `⌘K` / `Ctrl+K` | Open Command Palette                         |
| `B`             | Toggle Sidebar Collapse                      |
| `T`             | Cycle Theme (`Light` / `Dark` / `Semi-Dark`) |
| `?`             | Open Keyboard Shortcuts Cheatsheet           |
| `Esc`           | Close active modal, drawer, or popover       |

---

## License

MIT — see [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).
