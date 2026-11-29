# AKROM.DEV

**Independent Engineering & Security Lab**

AKROM.DEV is a personal engineering platform by Akrom Rustamov, combining backend engineering, application security, practical developer utilities and technical research.

The platform is organized around three areas:

- **BUILD** — backend systems, architecture and engineering projects.
- **BREAK** — application security, network analysis and controlled experiments.
- **UNDERSTAND** — practical tools, technical research and reproducible explanations.

## Platform

- **Lab** — browser-side utilities and security tools. The JWT Inspector decodes token structure locally; it does not verify signatures or transmit token contents.
- **Research** — technical articles, field notes and lab reports.
- **Projects** — engineering case studies and selected open-source work.
- **Activity** — public development activity and project updates.
- **About** — technical profile, experience and contact information.

The site supports Uzbek, Russian and English.

## Technology

- Next.js App Router
- React and TypeScript
- next-intl
- CSS Modules and CSS custom properties
- MDX-based research content (migration strategy is documented in the roadmap)

## Local development

Requirements: Node.js compatible with the installed Next.js version and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Quality checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Product roadmap

See [docs/AKROM-DEV-ROADMAP.md](docs/AKROM-DEV-ROADMAP.md) for product direction, phased delivery, architecture, security requirements and release gates.

## Privacy and responsible use

Tools that process credentials or tokens should do so locally whenever possible. JWT decoding is not cryptographic verification. Remote security analysis must be explicitly scoped and protected against SSRF, resource exhaustion and unauthorized scanning. Use security tools only on systems you own or are authorized to assess.

## License

Unless a file or directory states otherwise, the repository is published under the license specified in the repository root.
