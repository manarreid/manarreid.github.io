# Manar Eid: blog

Source of <https://manarreid.github.io>. Built with [Astro](https://astro.build/) and the MIT-licensed [AstroPaper](https://github.com/satnaing/astro-paper) theme.

## Writing a post

1. Copy `src/content/posts/_TEMPLATE.md` to a new file in the same folder, for example `src/content/posts/my-first-writeup.md`.
2. Fill in the front matter (`title`, `description`, `pubDatetime`, `tags`) and change `draft: true` to `draft: false`.
3. Commit to `main`. GitHub builds and publishes the site in a couple of minutes.

Posts with `draft: true` are not published. Arabic paragraphs go inside `<div dir="rtl" lang="ar">` (keep the blank lines around the text).

See `WRITING-GUIDE.md` for what to write, the tag list and the rules for write-ups. For room and CTF write-ups, copy `src/content/posts/_TEMPLATE-writeup.md` instead.

## Editing pages

- Home intro: `src/pages/index.astro`
- About: `src/content/pages/about.md`
- Projects: `src/content/pages/projects.md`
- Contact: `src/content/pages/contact.md`
- Site title, links and settings: `astro-paper.config.ts`

## Running locally (optional)

Needs Node.js 22.23.4 or newer and pnpm.

```bash
pnpm install
pnpm dev
```
