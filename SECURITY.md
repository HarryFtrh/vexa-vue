# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 2.17.x  | Yes       |
| < 2.17  | No        |

## Production Frontend Hardening

- **Authentication Cookies**: The demo login flow stores a mock bearer token in `localStorage` for standalone static preview. In production deployments, configure your API backend to issue `HttpOnly; Secure; SameSite=Strict` session cookies and send requests with `credentials: 'include'`.
- **Strict CSP Ready**: All HTML entrypoints avoid inline event handlers (`onload`, `onclick`) and components avoid raw HTML sinks (`v-html` / `{@html}` / `innerHTML`), allowing strict Content Security Policy headers without `'unsafe-inline'` scripts.
- **Referrer Policy**: Entrypoints include `<meta name="referrer" content="strict-origin-when-cross-origin" />`.

## Reporting a Vulnerability

If you discover a security vulnerability in **Vexa Dashboard**, please **do not** open a public GitHub issue.

Instead, report it privately via GitHub Security Advisories or email `harryftrh@gmail.com` with:

- A clear description of the vulnerability and potential impact
- Reproduction steps or a minimal proof of concept
- Affected files, components, or dependencies

We aim to acknowledge reports within **48 hours** and release a patched version as soon as a fix is verified.
