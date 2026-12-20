# Visual direction and review checklist

Distilled from the 26 review comments on episode 1. Each rule cites the kind of
comment it came from.

## Direction rules

1. **Every scene has a different visual grammar, one world overall.** Episode 1:
   macro moth → relay diagram → logbook spotlight → timeline rewind → typewriter
   → minimal type. Pick a world per episode (desk, 1983 terminal room…) and vary
   the grammar inside it.
2. **Something always moves.** Holding a static card for > 2 s drew「動きが欲しい」
   four times. Use slow push-ins, parallax, drifting paper, a cursor.
3. **緩急 on every counter and reveal.** Linear motion drew「緩急が欲しい」five
   times. Default to `Easings.easeInOutExpo` for counters and big moves: fast in
   the middle, settle at the end.
4. **Continuity across chapter cuts.** Prefer a match cut or following the same
   object over a hard cut to black (「シーン切替はアニメーションで続くように」).
   If a cut goes to a plain background, keep the previous shot faintly overlaid.
5. **Sound must have a picture.** An SE with nothing moving on screen was flagged.
   Every SE lands on a visible event in the same frame.
6. **Do not mute the music for a reveal.** Lower it instead (「音楽は止めなくて良い」).
7. **Read documents up close.** Show letters and logs large, and move the text
   (scroll or follow with the camera), rather than a small card on a desk.
8. **Avoid the generic AI look.** Gradient rounded cards, glassmorphism, emoji
   icons, centred stacks of pills were called「AI デザイン」「Claude っぽい」.
   Use period-true materials (paper, ink, phosphor, letterpress) and asymmetric
   layouts.
9. **Optical centring.** Trailing punctuation (、。) shifts a centred line left;
   nudge it right.
10. **Subtitles match speech exactly**, including small particles; re-check after
    every TTS change.
11. **Frame 0 is the thumbnail.** It shows the subject and the big caption, never
    a flat background (`blank_first_frame`).
12. **Check overflow** of underlines, carets and highlights against glyph metrics
    (`useTextMetrics`), especially descenders like “p”.

## Review checklist (before export)

- [ ] Contact sheet every 120 frames looked at; no scene static for > 2 s
- [ ] Each Q. scene opens with motion within 0.5 s
- [ ] All counters / big moves eased; nothing linear unless intentional
- [ ] Every SE has a matching visual event
- [ ] Music never fully muted
- [ ] Subtitles match the voice word for word
- [ ] No text overflow; punctuation-centred lines nudged
- [ ] Credits bar shows the source of each photo while it is on screen
- [ ] `--check-quality` passes (flashing, contrast, short shots, first frame)
- [ ] Watched once at phone size with sound, once muted
