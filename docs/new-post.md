# Jak dodać wpis

Tak samo jak w Jekyllu.

1. Plik w `src/content/posts/` o nazwie `YYYY-MM-DD-slug.md` (albo `.mdx`, gdy używasz komponentów). Adres to `/en/posts/<slug>/` (nazwa bez prefiksu daty). Prefiks służy tylko porządkowi plików; liczy się `date` z front matter.
2. Front matter jak w `_posts`:

```yaml
---
title: "Tytuł"
date: 2026-10-18 09:00:00 +0200   # też `+/-0200` albo bez strefy: zawsze czas Europe/Warsaw
description: Krótki opis.
categories: [ Software, Architecture ]
tags: [ job, architecture ]
image:
  path: /assets/images/obrazek.png   # opcjonalnie też `alt:`
published: true                      # `false` = szkic (nie trafia na listy, do feedu ani do wyszukiwarki)
last_modified_at: 2026-10-20 10:00:00 +0200   # opcjonalnie
---
```

3. Obrazki w `public/assets/images/`. Wpisy z animowanymi komponentami (`Diagram`, `Steps`, `Reveal`, komponenty Astro) to `.mdx` z importami; opis komponentów: `src/components/post/README.md`.
   Callouty w zwykłym `.md` (bez MDX i importów): `:::warn` ... `:::` (też `:::tip`, `:::info`, `:::error`; własna etykieta: `:::warn[Uwaga]`). Wygląd identyczny jak komponenty `Warn`/`Tip`/`Info`/`Error` (wtyczka `src/plugins/remark-callouts.ts`, style w `global.css`):

```md
:::warn
Treść ostrzeżenia, może mieć `kod` i kilka akapitów.
:::
```
4. Kolejność na listach: malejąco po `date`, remis rozstrzyga slug.
