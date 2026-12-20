# Script

## Shape

| Scene | Job | Typical length |
| --- | --- | --- |
| S1 掴み | State the belief, then contradict it within ~5 s | 5–8 s |
| S2 Q.1 | What the thing is (minimum context) | 12–18 s |
| S3 Q.2 | Where it came from (date, place, person) | 15–20 s |
| S4 Q.3 見せ場 | The document that flips the belief | 15–20 s |
| S5 Q.4 | The nuance: who else is right, what is unknown | 15–18 s |
| S6 締め | A concrete payoff story + one-line moral + comment question | 15–20 s |

For 120–180 s Shorts, add one more Q scene (e.g. how the word spread) rather
than padding lines, and keep a new Q tag roughly every 20 s. For 3–5 min
long-form, use chapters instead of Q tags, list them as YouTube chapters in the
description, and add short wordless demo beats (4–8 s of screen recording or
animation) so the voice is not continuous for four minutes.

## Length budget

- Episode 1 measured **~7.4 characters per second** including gaps
  (961 characters of dialogue → 129.1 s with VOICEVOX).
- Budget = target seconds × 7.4. For 95 s, about 700 characters of dialogue.
- Mark two lines per script as「尺が超えたら削る」.

## Line rules

- One idea per line; 1 line ≤ 45 characters where possible.
- 解説 carries facts; 聞き手 voices the viewer's doubt or the wrong belief, and
  never states facts.
- Every factual line ends with `［F#］` in the doc (not shown on screen).
- The hook line is said by 聞き手 as the common belief; 解説 contradicts it in
  the next line.
- End with a question the viewer can answer from their own experience
  (「ほかにも○○な言葉、知ってたら教えてほしいのだ！」). Not a yes/no question.
- Optional: one line that nods to the previous episode (「どこかで聞いた話ね」).

## Into Celesta (`src/script.ts`)

Keep the schema from episode 1:

```ts
export interface ScriptLine {
  id: string;            // 's3_02'
  scene: SceneId;        // 's1'…'s6'
  speaker: 'metan' | 'zunda';
  text: string;          // what the subtitle shows
  chunks?: readonly string[]; // one-line subtitle pieces, switched with speech
  spokenText?: string;   // hiragana / katakana reading for TTS
  gap?: number;          // seconds of silence after the line
}
```

- Put readings for English words, numbers and names in `spokenText`
  (`Mark II` → マークツー, `1983年` → せんきゅうひゃくはちじゅうさんねん when TTS
  misreads, `RFC` → アールエフシー).
- Break `chunks` at phrase boundaries; never split inside 「」 (see
  `displayChunks` in episode 1).
- Gaps: 0.08–0.12 s inside an exchange, 0.24–0.42 s before a reveal, ~1.0 s after
  the final line.
- Drive camera keys, SE cues and subtitle timing from the voice plan (episode 1:
  `cameraKeys(voice)`, `defineSfx(voice)`). Never hard-code seconds.
