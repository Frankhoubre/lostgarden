<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes: APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Copy

Never use the em dash (`—`, U+2014) in user-facing text. Use commas, periods, colons, or the middle dot (`·`) instead.

## Vercel Cost & Crawler Guardrails (2026-12-30)

- **ISR `revalidate`**: keep `sitemap.ts` >= `86400` and webtoon pages >= `3600` (never `60` on public content pages).
- **Images**: never enable `"image/avif"` in `next.config.ts` (`formats: ["image/webp"]`, `minimumCacheTTL: 2592000`).
- **Crawlers (`app/robots.ts` + Vercel Firewall)**: disallow/block `Bytespider`, `YisouSpider`, `HTTrack`, `WebCopier`, `CyotekWebCopy`. Never block `CCBot`, `AhrefsBot`, `meta-webindexer`, `meta-externalagent`, `Googlebot`, `Google-Extended`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude*`, `Perplexity*`, `Bingbot`, `Applebot`.
- **Deploys**: batch changes into 1 push/day max; keep Vercel Build Machine on `Standard`.
