# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-01

### Changed

- Flattened `src/` into idiomatic standalone folders (`styles/`, `data/`, `sdk/`, `utils/`) and removed all legacy `@vexa/*` monorepo aliases.
- Updated HTML meta tags, PWA manifest colors (`#25293c` / `#7367f0`), and replaced internal backend strings with vendor-neutral enterprise SaaS copy.
- Synchronized the `starter` branch with the new idiomatic structure and eliminated all dead links.

### Fixed

- Stacked `Visible Columns` checkboxes cleanly in a vertical flex column inside `VDataTable` popovers.
- Removed leftover `backdrop-filter` blur on `ThemePopover` for consistent solid card surfaces.

### Added

- Commercial repository hygiene files: `.env.example`, `.editorconfig`, `.nvmrc`, `CHANGELOG.md`, `CONTRIBUTING.md`, GitHub issue & PR templates, and `format:check` / `check:all` scripts.

## [2.0.0] - 2026-12-01

### Added

- Standalone Vue 3 + Vite 8 + Tailwind CSS v4 admin dashboard with 48 reusable UI components and 30+ pages.
- TanStack Table v9, Floating UI viewport-aware overlays, AutoAnimate micro-interactions, Native View Transitions, self-hosted `Public Sans Variable` font, Zod v4 validation, Dayjs formatting, and keyboard shortcuts (`⌘K`, `B`, `T`, `?`, `Esc`).
- Clean `starter` branch for new projects, GitHub Actions CI, and automated GitHub Releases.
