# Portfolio builder design

## Intent

People who need a portfolio they can send should fill in their work, pick a look, and publish a page. They should not have to design the site from scratch.

## Goals

- Studio for profile, projects, images, process notes, and contact.
- Ten distinct portfolio themes in current common use.
- Upload a reference image or page screenshot; analyze it and generate a matching theme.
- Publish with **Tạo Portfolio**.
- Private by default. **Chia sẻ cho mọi người** creates a public `/p/[slug]` link.
- Each portfolio has a secret edit link. No accounts in this version.
- Builder UI stays quiet and tool-like. Themes look like real portfolios.

## Non-goals

- Email/password accounts
- Custom domains
- Payments
- Multi-page CMS

## Constraints

- Empty repo, Next.js on Vercel via GitHub `quocnguyenq/portfolio_builder`.
- API key stays in environment variables, never in source.
- Local filesystem storage; Vercel uses Blob when `BLOB_READ_WRITE_TOKEN` is set.

## Approach

Next.js App Router. One portfolio document, one renderer driven by theme tokens. AI returns tokens (color, type, layout, density), not a full custom site. Secret edit key in the studio URL.

## Calls

- Vietnamese UI
- No login; edit link + public share link
- Product name: **Bày**
