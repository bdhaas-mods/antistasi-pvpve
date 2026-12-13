# README_DEV – rules for page builders

Static site for GitHub Pages. **Plain HTML/CSS/JS, no build step, no frameworks, no JS CDNs.**
Only external resource: Google Fonts (Oswald + Roboto Condensed, already linked in the template).

## Files

| Path | What |
|---|---|
| `_template.html` | Page skeleton. **Copy it** to `<page>.html` and edit the 5 places marked `EDIT`. Remove the first comment line. |
| `assets/css/site.css` | The whole design system. Don't add `<style>` blocks; if a page truly needs something new, add a small, clearly commented block at the end of `site.css` (prefix classes with the page name, e.g. `.gp-…`). |
| `assets/js/site.js` | Language switch, nav, lightbox, accordion, reveal, video control. No page JS needed for the components below. |
| `assets/media/` | All images/clips (see `research/media.md`). Use relative paths: `assets/media/shot_05.jpg`. |
| `index.html` | Home (reference implementation – look at it for real examples). |
| `404.html` | Writes a `<base>` (`/antistasi-pvpve/` on github.io, `/` locally) so assets load from any bad URL – don't copy that script into other pages. |

## Pages + nav (fixed list – do not change order or names)

| File | `body data-page` | EN | RU |
|---|---|---|---|
| `index.html` | `index` | Home | Главная |
| `gameplay.html` | `gameplay` | Gameplay | Геймплей |
| `join.html` | `join` | Join | Как играть |
| `events.html` | `events` | Events | Ивенты |
| `media.html` | `media` | Media | Медиа |
| `community.html` | `community` | Community | Сообщество |

The header, footer and floating socials are copied **as-is** from the template (the active nav link is set by JS from `data-page`).
Anchors the home page already links to – **gameplay.html must have these ids**:
`#factions #loop #global-events #modules #flag-capture #spy #insurance #radio-truck #catch-up #occupants`.
Join page should have `#steps #modlist #teamspeak #faq`. Events page `#test-event-2026-12-12 #next`.

## Bilingual pattern (EN primary + RU)

`<html data-lang="en|ru">` is set before paint (inline head script) and by `site.js`. CSS hides every element whose
`lang` attribute isn't the active language:

```css
html[data-lang="en"] [lang="ru"], html[data-lang="ru"] [lang="en"] { display: none !important; }
```

So **every visible text is written twice as siblings**:

```html
<h2><span lang="en">Get in the fight</span><span lang="ru">Вступайте в бой</span></h2>
<p lang="en">Full paragraph…</p>
<p lang="ru">Полный абзац…</p>
<li lang="en">…</li><li lang="ru">…</li>
```

- Put `lang` on the **smallest whole element** (a `<p>`, `<li>`, `<h3>`…) or wrap with `<span lang>` inside it. Never put
  `lang="en"` on a container that also holds the RU text.
- Text that is the same in both languages (names, numbers, "PvP", "Steam Workshop") needs no `lang`.
- Attributes (alt, title, aria-label, placeholder): add `data-i18n` plus `data-en-<attr>` / `data-ru-<attr>`:
  `<img src="…" alt="Rebel squad" data-i18n data-en-alt="Rebel squad" data-ru-alt="Отряд повстанцев">`
- Page title: `<html data-title-en="…" data-title-ru="…">` (+ the same EN text in `<title>`).
- Links to the survey: add `data-survey` → JS appends `?lang=ru` for Russian readers.
- Language choice: `?lang=ru|en` > localStorage `au_lang` > browser language (`ru*` → RU) > EN.
- JS fires `document` event `langchange` (`e.detail.lang`) if a page ever needs it.
- Russian: natural, not word-for-word. Keep in-game names untranslated: Rebels 1, Rebels 2, Petros = Петрос, Zeus.
  Occupants = оккупанты. Chernarus 2020 stays Latin. Discord channel names stay as-is (#modlist, #rules).

## Key links (use exactly)

- Survey: `https://basdehaas19981010-ops.github.io/antistasi-survey/` (+ `data-survey`)
- Discord: `https://discord.gg/U7F3rzHfPR`
- YouTube: `https://www.youtube.com/@Bdhaas` · Medal: `https://medal.tv/u/bdhaas`
- Steam Workshop: `https://steamcommunity.com/sharedfiles/filedetails/?id=3853487181`
- GitHub: `https://github.com/basdehaas19981010-ops/antistasi-pvpve`

External `http` links get `target="_blank" rel="noopener"` automatically (JS).

## Privacy (hard rules)

Never publish IP addresses, ports, server or TeamSpeak passwords, e-mails, Steam UIDs, real names. Server address and
TeamSpeak details → "in Discord #join-server / #teamspeak". Don't name players. Don't post anything anywhere.

## Layout

```html
<section class="page-hero"><div class="wrap">
  <span class="kicker">…</span><h1>…</h1><p>…</p>
</div></section>

<section class="section" id="x"><div class="wrap"> … </div></section>   <!-- .wrap.narrow = 820px for text pages -->
```

Grids: `.grid.grid-2 | .grid-3 | .grid-4` (collapse automatically). `.split` = text | image (`.split.reverse` swaps).
`.row` = flex row of buttons. Spacing helpers: `.mt-0 .mt-1 .mt-2 .mt-3 .mb-0`. Text: `.muted .small .center .accent`.
Scroll reveal: add `reveal` (optionally `d1 d2 d3` for delay) to any block.

## Components (copy these)

**Section caption** (orange bar + grey subtitle) – every section starts with one:
```html
<div class="caption"><div class="bar"></div><div>
  <h2><span lang="en">Title</span><span lang="ru">Заголовок</span></h2>
  <small><span lang="en">Subtitle</span><span lang="ru">Подзаголовок</span></small>
</div></div>
```
Caption + button on the right: wrap in `<div class="caption-row"> caption … <a class="btn ghost small">…</a></div>`.

**Panel** (dark translucent box, orange top-left tick): `<div class="panel"> <p class="lead">…</p> <p>…</p> </div>`
**Callout**: `<div class="callout">…</div>` · warning: `.callout.warn`
**Quote**: `<blockquote class="quote">…<cite>…</cite></blockquote>`
**Lists**: `<ul class="list">` (orange diamonds)

**Buttons**: `<a class="btn primary">` (orange) · `.btn.ghost` · `.btn.discord` (blurple) · add `.small`.
Icon inside a button: inline `<svg viewBox="0 0 24 24">…</svg>` (copy paths from the footer icons). Text link with arrow: `<a class="link-arrow">`.

**Badges**: `<span class="badge"><i>◆</i>Text</span>` · `.badge.accent` · `.badge.green` (Rebels 1) · `.badge.red` (Rebels 2) ·
`.badge.blue` (Occupants). Wrap several in `<div class="badges">`. Colour squares: `<span class="dot-green"></span>` (`dot-red`, `dot-blue`).

**Card** (link card with looping clip):
```html
<a class="card" href="gameplay.html#modules">
  <div class="card-media">
    <video data-autoplay muted loop playsinline preload="none" poster="assets/media/clip_sling.jpg"><source src="assets/media/clip_sling.mp4" type="video/mp4"></video>
    <span class="badge accent">Optional</span>
  </div>
  <div class="card-body">
    <span class="kicker">…</span>
    <h3>…</h3><p lang="en">…</p><p lang="ru">…</p>
    <span class="more"><span lang="en">Read more</span><span lang="ru">Подробнее</span></span>
  </div>
</a>
```
`card-media` may hold an `<img>` instead. A non-link card is `<div class="card">`. Icon card: `<div class="card icon-card"><div class="card-body"><div class="ic">◆</div>…`.
`video[data-autoplay]` clips are played by JS only while on screen (and never with reduced motion) – **don't add `autoplay`**.

**Faction card**: `<div class="card faction green"><div class="card-body"><h3>Rebels 1</h3><span class="side">Independent · south-west</span>…` (`red`, `blue`).

**Feature** (big clip beside text): 
```html
<div class="feature">            <!-- .feature.reverse puts media on the right -->
  <div class="feature-media"><video data-autoplay muted loop playsinline preload="none" poster="assets/media/clip_raid.jpg"><source src="assets/media/clip_raid.mp4" type="video/mp4"></video></div>
  <div class="feature-body"><h3>…</h3><p>…</p><ul><li>…</li></ul></div>
</div>
```

**Stat tiles**: `<div class="stats"><div class="stat"><b>50,000</b><span lang="en">Start money</span><span lang="ru">…</span></div>…</div>`

**Timeline**:
```html
<ol class="timeline">
  <li class="done"><span class="time">21 Nov</span><h4>…</h4><p>…</p></li>   <!-- .done / .highlight = filled diamond -->
</ol>
```

**Steps 1-2-3**: `<ol class="steps"><li><h3>…</h3><p>…</p></li>…</ol>` (vertical list) · `.steps.cols` (cards side by side).

**Table** (mod list etc.):
```html
<div class="table-wrap"><table class="table">
  <thead><tr><th>#</th><th>Mod</th><th>Workshop</th></tr></thead>
  <tbody><tr><td class="num">1</td><td>CBA_A3</td><td><a href="…">Open</a></td></tr></tbody>
</table></div>
```
`<span class="own">by bdhaas</span>` = small orange tag in a cell.

**Accordion / FAQ** (native `<details>`, works without JS; `data-single` = only one open):
```html
<div class="accordion" data-single>
  <details class="acc" id="faq-map">
    <summary><span lang="en">Which map?</span><span lang="ru">Какая карта?</span></summary>
    <div class="acc-body"><p lang="en">…</p><p lang="ru">…</p></div>
  </details>
</div>
```
A URL hash `#faq-map` opens that item.

**Gallery + lightbox** (images and mp4 clips; same `data-lightbox` value = one swipeable group):
```html
<div class="gallery">            <!-- .gallery.strip = 6 small in a row -->
  <a class="gallery-item" href="assets/media/shot_03.jpg" data-lightbox="g1">
    <img src="assets/media/thumb_03.jpg" width="480" height="270" loading="lazy" alt="…">
    <span class="cap"><span lang="en">Caption</span><span lang="ru">Подпись</span></span>
  </a>
  <a class="gallery-item is-video" href="assets/media/clip_heli.mp4" data-poster="assets/media/clip_heli.jpg" data-lightbox="g1">
    <img src="assets/media/clip_heli.jpg" alt="…"><span class="cap">…</span></a>
</div>
```

**Trailer / video frame**: `<div class="video-frame"><video controls preload="none" playsinline poster="assets/media/trailer_poster.jpg"><source src="assets/media/trailer.mp4" type="video/mp4"></video></div>` (also fits a YouTube `<iframe>`).
**Framed image**: `<div class="framed"><img …></div>`.
**CTA band**: `<div class="cta-band"><span class="tag">…</span><h2 class="mt-2">…</h2><p>…</p><div class="row">buttons</div></div>`.
**Survey strip**: see `index.html` (`a.survey-strip[data-survey]`).
**Tag** (outlined caps label): `<span class="tag">…</span>`.

## Colours

`--accent #e8a23a` · `--green` Rebels 1 · `--red` Rebels 2 · `--blue` Occupants · `--muted` grey text · `--panel` box background.

## Checks before you hand in

- Both languages complete (switch EN/RU in the header; nothing should be missing or doubled).
- 360 px wide: no horizontal scroll (tables scroll inside `.table-wrap`).
- Only facts from `research/*.md`; nothing marked (?) stated as certain; no private data.
- Images have `width`/`height` and `loading="lazy"` (except the first screen).
