# AKROM.DEV — Product & Engineering Roadmap

## Product direction

**AKROM.DEV — Independent Engineering & Security Lab**

A hybrid personal engineering platform combining:
- **BUILD:** backend engineering, architecture, production-oriented projects.
- **BREAK:** application security, network analysis, controlled experiments.
- **UNDERSTAND:** practical tools, research notes, reproducible technical explanations.

The site must be useful without requiring visitors to know the author's background. The personal profile remains visible, but utility and evidence of engineering work become the primary reasons to return.

## Confirmed constraints

- Identity: hybrid engineering + cybersecurity.
- Delivery: gradual modernization; preserve working pages and existing content routes.
- Visual direction: dark graphite, restrained Matrix green, pixel/terminal motifs, editorial typography.
- Product areas: Lab, Research, GitHub activity, RU/EN/UZ multilingual experience.
- Hosting: prefer static generation and browser-side processing; introduce server compute only where required.
- Existing default branch `master` is protected from this initiative. All work happens on `feature/akrom-dev-platform-foundation` and later through review.

## Product information architecture

- `/` — concise identity, featured tools, selected projects, recent research, activity snapshot.
- `/lab` — searchable directory of practical tools and experiments.
- `/lab/jwt-inspector` — client-side JWT structure and claims inspector; never transmit token content.
- `/lab/developer-toolbox` — local JSON, Base64, URL, UUID and timestamp utilities.
- `/lab/http-analyzer` — later phase; analyze a user-provided response or a strictly validated target through a controlled server-side fetcher.
- `/lab/cve-intelligence` — later phase; CVE/CVSS/CWE search backed by trusted public data and cache.
- `/research` — technical articles, lab reports and field notes.
- `/projects` — engineering case studies with architecture, trade-offs, constraints and verifiable outcomes.
- `/about` — profile, focused skills, experience, certificates and contact.

## Delivery plan

### Phase 0 — Foundation (current branch)
1. Add this roadmap and contribution conventions.
2. Establish the Lab route and a first fully local tool (JWT Inspector).
3. Add shared visual tokens for the Lab surface without replacing the global theme system.
4. Add RU/EN/UZ copy for new navigation and Lab UI.
5. Validate type safety, lint, production build, keyboard use, mobile layout and reduced-motion behavior.

**Exit criteria:** existing routes remain intact; new Lab route is reachable in all locales; JWT inspection happens entirely in the browser; no token is logged, persisted, or sent over the network.

### Phase 1 — Identity and navigation
1. Rework the hero copy around BUILD / BREAK / UNDERSTAND.
2. Add Lab and Research to the primary navigation.
3. Make featured tools visible above the fold or immediately after the hero.
4. Refine project cards into evidence-based case studies.
5. Keep the current profile, certificates, contact form and legacy blog reachable.

**Exit criteria:** a first-time visitor understands the author's focus and can reach a useful tool in one interaction.

### Phase 2 — Research system
1. Rebrand Blog as Research in navigation and page presentation while retaining stable legacy URLs.
2. Define article metadata: category, difficulty, status (draft/experimental/verified), updatedAt, sources, related tool/project.
3. Archive or revise outdated posts; do not silently present old instructions as current.
4. Publish fewer, deeper articles with code, reproducible labs and references.
5. Preserve localized content and provide an explicit fallback when a translation is unavailable.

**Exit criteria:** each published research item has a clear scope, date, sources and verification status.

### Phase 3 — Utility expansion
1. Developer Toolbox: JSON formatter/validator, Base64, URL encode/decode, UUID and timestamp tools.
2. CVE Intelligence: search and structured vulnerability details using trusted sources, rate limits and cache.
3. HTTP Security Analyzer: initially support pasted response headers; add remote target analysis only with SSRF-safe infrastructure.
4. PCAP analysis remains a separate advanced project; prefer local/WASM processing and strict file/resource limits.

**Exit criteria:** every tool has tests, input limits, accessible error states, privacy disclosure and no fake/demo success behavior.

### Phase 4 — Activity and discovery
1. GitHub activity via public API with cache and graceful rate-limit fallback.
2. Separate authored engineering activity from raw commit noise.
3. Add structured metadata, sitemap coverage, canonical URLs, Open Graph and JSON-LD.
4. Add privacy-conscious analytics only if needed and document retention.
5. Measure Core Web Vitals, accessibility and search landing-page performance.

**Exit criteria:** content and activity remain useful during API outages and do not expose private repository data.

## Technical architecture

- Keep the current Next.js App Router, React, TypeScript and next-intl stack.
- Prefer Server Components for static content; use Client Components only for real interaction.
- Keep tool logic in isolated feature modules (input parsing, validation, domain logic, UI).
- Use CSS Modules for component-specific styling and existing CSS custom properties for theme-aware surfaces.
- Use dynamic imports for heavy editors/visualizations; do not add animation or UI dependencies without a measured need.
- Use static generation for profile, project, research and tool directory pages where possible.
- Use serverless/API routes only for remote data or operations that cannot safely run in the browser.
- Keep RU, EN and UZ routes and translation parity for all user-facing functionality.

## Security and privacy requirements

- JWT Inspector: decode only; explicitly state that decoding does not verify a signature. Do not send tokens to APIs, log them, store them in localStorage, or include them in analytics.
- Remote URL analysis: block loopback, private, link-local, multicast and reserved IPv4/IPv6 ranges after DNS resolution; defend against DNS rebinding and redirects; enforce protocol, port, timeout, response-size and concurrency limits. Never expose arbitrary URL fetch as an unrestricted proxy.
- File analysis: enforce size/type limits, process in a worker where appropriate, avoid executing uploaded content and release resources.
- External vulnerability data: validate schemas, cache safely, identify source and last-updated time, and handle upstream outages.
- Secrets: no API keys in client bundles or repository; use environment variables and least-privilege tokens.
- Accessibility: keyboard navigation, visible focus, semantic labels, sufficient contrast and reduced-motion support.

## Design system

- Dark graphite base, subtle grid/noise, Matrix green as a restrained action/status accent.
- Pixel-art is used as a signature motif, not as a full-screen gimmick.
- Technical mono typography for metadata; readable editorial sans-serif for body copy.
- Motion is purposeful, short and progressive-enhancement friendly.
- Every component must work on touch devices and with `prefers-reduced-motion: reduce`.
- Maintain a coherent contrast and token system; avoid hard-coded colors in new component styles.

## Quality gates

For every phase:
1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build`
4. Test all three locale routes.
5. Verify mobile layout, keyboard-only navigation and reduced-motion mode.
6. Review security/privacy behavior for every tool before release.

No phase is considered complete solely because the UI renders. Functional behavior, error handling, privacy and regression checks are part of acceptance.
