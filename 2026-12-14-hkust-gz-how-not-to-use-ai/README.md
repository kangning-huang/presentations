# How (not) to use AI — HTML slides, version 2

A second, free-form take on the HKUST(GZ) talk (14 Dec 2026). Same key messages and the
same bullet wording as version 1 (`../HTML slides/`), but every point is shown as a live
animated demonstration instead of a bullet list. Version 1 is untouched.

## Present

Open **`How (not) to use AI - v2.html`**. It is one self-contained file (fonts, images and
code are embedded), so it works offline and from Google Drive in Safari.

| Key | Action |
| --- | --- |
| → / Space / click / swipe / scroll | next step |
| ← | previous step |
| Home / End | first / last scene |
| F | fullscreen |
| E (or the top-left corner) | edit text in place; edits are kept in this browser |

8 scenes, 37 steps: Title · Prologue (2) · Agenda (3) · Learn (9) · Work (8) · Write (10) ·
Closing (3) · Thank you. The URL hash is `#scene.step`, so a reload resumes where you were.

## Edit and rebuild

Sources are in `src/`; run `python3 build.py` to regenerate the single HTML file.

| File | Contents |
| --- | --- |
| `src/body.html` | all scenes and their text |
| `src/style.css` | theme and per-scene layout (colours are CSS variables at the top) |
| `src/core.js` | engine: navigation, shader backdrop, particle "orb", text effects, edit mode |
| `src/scenes.js` | per-scene animation logic |
| `src/viewport-base.css` | fixed 1920×1080 stage (from the frontend-slides skill) |
| `src/.fonts.css` | cached Google Fonts (Atkinson Hyperlegible Next + Atkinson Hyperlegible Mono), embedded at build; delete it to re-download after changing `FONTS` in `build.py` |
| `build.py` | inlines everything into one file |

## Files copied in (2026-12-09)

| File in `assets/` | Source | Transformation |
| --- | --- | --- |
| `contact_website.webp` | `../HTML slides/assets/contact_website.webp` | none (copy) |
| `contact_website_qr.png` | `../HTML slides/assets/contact_website_qr.png` | none (copy) |
| `contact_wechat.webp` | `../HTML slides/assets/contact_wechat.webp` | none (copy) |
| `contact_wechat_qr.png` | `../HTML slides/assets/contact_wechat_qr.png` | none (copy) |
| `vibe_imagined.webp` | generated 2026-12-09 with Codex CLI's built-in image tool (original: `png-originals/vibe_imagined.png`, 1536×1024) | converted to WebP q86 |
| `vibe_after.webp` | same (original: `png-originals/vibe_after.png`, 1672×941) | converted to WebP q86 |
| `teacher_socrates.webp` | same, transparent background (original: `png-originals/teacher_socrates.png`, 1199×1312; regenerated 2026-12-10 with a leaner, upright build after David's *The Death of Socrates*, replacing the first stockier version) | resized to 1100 px high, WebP q88 |
| `teacher_feynman.webp` | same, transparent background (original: `png-originals/teacher_feynman.png`, 1122×1402) | resized to 1100 px high, WebP q88 |

The people on the slides ("you" and the three colleagues) are drawn in code by `faceG()` in `src/core.js`, in the
crayon style of the version-1 illustrations (`../HTML slides/assets/`); each has their own skin, hair, eyes and mouth,
set in the `PEOPLE` table there. No version-1 image is embedded.

The four generated images are AI-made, not photographs: the two prologue scenes redraw the joke of
`../vibe coding meme image.png` (the agents have particle heads instead of the real people and company logos in
the original), and the Socrates and Feynman portraits are labelled "AI-generated portrait" on the slide.
Codex could not confirm which image-model version it used. `build.py` embeds only the `.webp` files.

The four contact files originally come from the Beijing deck (`2026_北京_黄康宁_nested scaling.pptx`); see
`../HTML slides/README.md` for how they were extracted. `build.py` embeds them as data URIs.

## Illustrative content added in v2

Not in the original deck, added only to stage the points: the title-slide line
"HKUST (Guangzhou) — 14 Dec 2026"; the two simulated AI-chat windows on the "prompt > output" step (the urban-heat prompts, replies and their
figures such as "3,000 cities" and "1 °C" are invented examples, not results); the speech bubbles in the prologue (the "Yes, boss" exchange, then the two agents' jargon
conversation, the ignored human questions, the counters and "…what are they talking about?"); the example prompt "My plan: skip the control
group." and its two replies; the 96% / 12% understanding gauges and R² = 0.99 (made-up
numbers for effect); the messy/clean draft about cities; the reviewer comments; the
"100% AI" stamp and stock AI phrases. All are editable in `src/body.html` / `src/scenes.js`.

## Fonts (changed 2026-12-09)

Originally Bricolage Grotesque / Shantell Sans (handwriting) / JetBrains Mono. Replaced with
**Atkinson Hyperlegible Next** (text; the former handwriting accents are now its bold italic)
and **Atkinson Hyperlegible Mono** (code and labels) for back-of-the-auditorium legibility.
Tight negative letter-spacing was relaxed to -0.01em throughout. To try another family, edit
`FONTS` in `build.py` and the three `--disp/--mono/--hand` variables at the top of `src/style.css`.
