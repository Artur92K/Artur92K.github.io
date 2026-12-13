# Jak dodać wpis

Najszybciej: `npm run new -- "Tytuł" --categories "Software,Architecture" --tags "a,b"` tworzy plik z front matterem (`--draft` = szkic, `--mdx` = wpis z komponentami). Nowy projekt: `npm run new:project -- "Nazwa" --status idea --kind tool`. Ręcznie:

1. Plik w `src/content/posts/` o nazwie `YYYY-MM-DD-slug.md` (albo `.mdx`, gdy używasz komponentów). Adres to `/en/posts/<slug>/` (nazwa bez prefiksu daty). Prefiks służy tylko porządkowi plików; liczy się `date` z front matter.
2. Front matter:

```yaml
---
title: "Tytuł"
date: 2026-10-18T09:00:00+02:00   # ISO z offsetem (Warszawa: +01:00 zimą, +02:00 latem); dni na stronie liczone w czasie Europe/Warsaw
description: Krótki opis.
categories: [ Software, Architecture ]
tags: [ job, architecture ]
image:
  path: /assets/images/obrazek.png   # opcjonalnie też `alt:`
published: true                      # `false` = szkic (nie trafia na listy, do feedu ani do wyszukiwarki)
lastModified: 2026-10-20T10:00:00+02:00   # opcjonalnie; dopiero ta linia pokazuje "Updated" (gdy ≥ 1 dzień po `date`)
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
