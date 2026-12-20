---
name: explainer-shorts
description: >-
  Plans, writes, builds, reviews, and publishes fact-checked explainer Shorts
  (Shorts of 120–180 s or long-form of 3–5 min, two-voice dialogue by 四国めたん×ずんだもん, Q-tag chapters, on-screen source credits) made with Celesta. Use
  when choosing a topic for a 解説ショート / 雑学動画 / 語源シリーズ, drafting
  its fact sheet or script, turning a script into src/script.ts, directing
  scenes and camera, reviewing a cut, writing the title, pinned comment and
  YouTube description, or reviewing view/like/comment numbers after posting.
  Also use for product-intro Shorts told in the same format.
---

# Explainer Shorts

A repeatable pipeline for short, sourced explainer videos. Built from episode 1
(【バグの語源】, 129 s, 800 views / 8 likes / 1 comment in the first 3 hours on a
new channel) and its 26 review comments. Celesta itself is covered by the
`celesta` skill; this skill covers **what** to make and **how good** it must be.

## Pipeline

Work through the phases in order. Each phase has a gate; do not start the next
phase until the gate passes.

| # | Phase | Output | Gate | Reference |
| --- | --- | --- | --- | --- |
| 1 | Topic | 1 topic + 1-line twist | Every load-bearing claim can be checked by the owner against a primary source | [topic-and-facts.md](references/topic-and-facts.md) |
| 2 | Facts | Fact sheet (F1…Fn) | Each row has a URL that was actually opened, and a confidence mark | [topic-and-facts.md](references/topic-and-facts.md) |
| 3 | Script | 6-scene script with `［F#］` tags | Every factual line carries a tag; length budget ≤ target | [script.md](references/script.md) |
| 4 | Direction | Per-scene camera / picture / sound notes | Each scene has its own visual grammar and one clear motion beat | [visual-direction.md](references/visual-direction.md) |
| 5 | Build | Celesta project (`src/script.ts` etc.) | `celesta` skill's verify steps + `--check-quality` pass | `celesta` skill |
| 6 | Review | Resolved `celesta-comments/` | Review checklist in visual-direction.md passes on a contact sheet | [visual-direction.md](references/visual-direction.md) |
| 7 | Publish | Title, pinned comment, description | Sources list matches the fact sheet one-to-one | [publish.md](references/publish.md) |
| 8 | Retro | KPI log entry + new lessons | Numbers at +3 h recorded; one change chosen for next episode | [kpi-retro.md](references/kpi-retro.md), [lessons.md](references/lessons.md) |

## Rules that never bend

1. **No unsourced claim on screen or in voice.** If a sentence is not backed by a
   fact-sheet row, cut it or soften it to what the source supports
   (「〜と読める」「〜と書いている」「分かっていない」).
2. **Say who said it.** Interpretations, second-hand stories and the author's own
   account are attributed in the line itself (「本人いわく」「博物館の説明では」).
3. **Primary sources over trivia sites.** Museum object pages, the author's own
   page, RFC text, patents, archives. Wikipedia only as a lead, never as the sole
   source of a load-bearing claim.
4. **Images: public domain, own work, or generated and labelled「イメージ」.** No
   portraits of real people; no copyrighted characters; credit every image.
5. **The owner audits before publish.** End every script with a checklist of what
   the owner must open and confirm. Never mark it done on their behalf.

## Format defaults (change only on request)

- 1080×1920, 30 fps, `lang="ja-JP"`, YouTube Shorts safe area (right 140 px,
  bottom 280 px).
- Speakers (fixed for the series): 解説 = 四国めたん（〜よ／〜わ／〜の）,
  聞き手 = ずんだもん（〜のだ）. Voices only, no portraits.
- BGM (fixed for the series): `Aha!` (Suno v6-mini), loaded from
  `assets/Aha!.mp3`, ducked under speech, never fully muted.
- Length and platform depend on the kind of video:

  | Kind | Platform | Canvas | Length | Scenes |
  | --- | --- | --- | --- | --- |
  | 雑学・語源 | YouTube Shorts | 1080×1920 | 120–180 s | 6–7: 掴み → Q.1 … Q.n → 締め |
  | 機能紹介・舞台裏 | YouTube (long-form) | 1920×1080 | 3–5 min | 7–9 chapters + YouTube chapter list |

- Baseline to keep or beat: episode 1 (Shorts, 129 s) had 735 views, 8 likes and
  1 comment about 5 hours after posting.
