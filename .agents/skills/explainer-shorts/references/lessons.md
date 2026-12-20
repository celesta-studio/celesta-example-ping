# Lessons log

## Episodes

### EP1 第1弾【バグの語源】（2026-12, repo: mika-f/celesta-example-bug-etymology）
- Length 129 s, 6 scenes, VOICEVOX 四国めたん×ずんだもん, BGM by Suno, SE by
  `@celesta-plugin/score`.
- +3h: 800 再生 / 8 いいね / 1 コメント（新規チャンネル）
- Worked: one primary document as the 見せ場 (the logbook's “actual”); fact
  sheet with tags; full source list in the description; distinct visual grammar
  per scene; voice-driven camera and SE.
- Review: 26 comments, all resolved. Themes: motion, easing, continuity, SE
  without picture, music mute, AI-looking design, subtitle sync, overflow.
- Change next: contradiction visible in the first second, a Q tag about every
  20 s, open question at the end, pinned comment. (Length stays 120–180 s.)

### EP2 第2弾【PINGの語源】（planned, Shorts, ~140 s, 7 scenes, repo: celesta-studio/celesta-example-ping, script: docs/claude/脚本.md）
- Twist: 作者本人は「ソナーの音」、RFC 1208 は略語として説明 →「二人とも正しいのかも」
- Levers tested: first second, Q tag every ~20 s, ending question, pinned comment.

### EP3 第3弾 Celesta 紹介（planned, long-form, ~3:55, 8 chapters, repo: celesta-studio/celesta-example-introduction, script: docs/claude/脚本.md）
- Audience: people interested in making videos with AI.
- Story: AI writes, AI checks its own frames, a human comments, AI fixes —
  shown with EP1's real code, 26 review comments and quality-check output.

## Topic backlog

| Topic | Twist | Primary source | Risk |
| --- | --- | --- | --- |
| Hello, World | 小文字とカンマの理由 | Kernighan の B チュートリアル、K&R | 由来の本人談が少ない |
| Cookie | magic cookie からの転用 | Netscape の仕様書、Montulli の記述 | 用語の初出が曖昧 |
| 2038年問題 | 1901年に戻る | POSIX `time_t` の範囲 | 低（計算で確認可） |
| 閏秒の廃止 | 61 秒の分が来なくなる | CGPM 2022 決議4 | 「いつから」の表現 |
