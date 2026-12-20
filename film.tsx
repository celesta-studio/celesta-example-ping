import { matchVoiceLevels, planDialogue } from '@celesta.studio/character';
import { DebugOverlay } from '@celesta.studio/debug';
import {
  Assets,
  Audio,
  Composition,
  Font,
  Sequence,
  frameKeyframes,
} from '@celesta.studio/react';
import { ScoreAudio } from '@celesta-plugin/score';
import { prepareNarration, timingFromVoicevox } from '@celesta-plugin/voicevox';
import { CreditHud, QTagHud, SubtitleHud } from './src/components/Hud';
import { Scene1Hook } from './src/scenes/Scene1Hook';
import { Scene2WhatIsPing } from './src/scenes/Scene2WhatIsPing';
import { Scene3WhoMadeIt } from './src/scenes/Scene3WhoMadeIt';
import { Scene4SonarOrigin } from './src/scenes/Scene4SonarOrigin';
import { Scene5AcronymTruth } from './src/scenes/Scene5AcronymTruth';
import { Scene6VerbAndChat } from './src/scenes/Scene6VerbAndChat';
import { Scene7Outro } from './src/scenes/Scene7Outro';
import {
  SCENE_META,
  SCRIPT,
  buildSubtitleCues,
  type SceneId,
  type VoiceBundle,
  type VoiceLine,
} from './src/script';
import { buildSfxScore, computeCueFrames, type CueFrames } from './src/sfx';
import { FPS, HEIGHT, WIDTH } from './src/theme';

let voiceBundle: VoiceBundle | null = null;
let cueFrames: CueFrames | null = null;
let sfxScore: ReturnType<typeof buildSfxScore> | null = null;

export async function prepare() {
  const rawLines = await prepareNarration(
    SCRIPT.map((line) => ({
      id: line.id,
      scene: line.scene,
      speaker: line.speaker,
      text: line.text,
      spokenText: line.spokenText,
      gap: line.gap,
    })),
    {
      speakers: {
        metan: {
          baseUrl: 'http://127.0.0.1:50021',
          styleId: 2,
          query: { speedScale: 1.1, intonationScale: 1.05 },
        },
        zunda: {
          baseUrl: 'http://127.0.0.1:50021',
          styleId: 3,
          query: { speedScale: 1.25, intonationScale: 1.1 },
        },
      },
      cacheDir: './.celesta/voices',
      concurrency: 3,
    },
  );

  // Re-attach typed script metadata (`scene`, `speaker`, `chunks`) and exact VOICEVOX timing
  const enriched: VoiceLine[] = rawLines.map((narrated, idx) => ({
    ...narrated,
    scene: SCRIPT[idx].scene,
    speaker: SCRIPT[idx].speaker,
    chunks: SCRIPT[idx].chunks,
    timing: narrated.narration?.query
      ? timingFromVoicevox(narrated.narration.query)
      : undefined,
  }));

  const matched = await matchVoiceLevels(enriched, {
    targetRmsDbfs: -18,
    peakCeilingDbfs: -1,
    maxBoostDb: 10,
    maxCutDb: 10,
  });

  const plan = await planDialogue<VoiceLine>(matched.lines, {
    fps: FPS,
    gap: 0.16,
    sceneLeadIn: 0.18,
  });

  const byScene = new Map<SceneId, { from: number; durationInFrames: number }>();
  for (const s of plan.scenes) {
    byScene.set(s.id as SceneId, { from: s.from, durationInFrames: s.durationInFrames });
  }
  const byLine = new Map(plan.lines.map((l) => [l.id, l]));

  const bundle: VoiceBundle = {
    plan,
    subtitles: buildSubtitleCues(plan, FPS),
    sceneRange: (id) => {
      const found = byScene.get(id);
      if (!found) throw new Error(`Missing planned scene: ${id}`);
      return found;
    },
    lineOf: (id) => {
      const found = byLine.get(id);
      if (!found) throw new Error(`Missing planned line: ${id}`);
      return found;
    },
  };

  const cues = computeCueFrames(bundle);
  const score = buildSfxScore(bundle, cues);
  await score.prepare();

  voiceBundle = bundle;
  cueFrames = cues;
  sfxScore = score;
}

export default function Film() {
  if (!voiceBundle || !cueFrames || !sfxScore) {
    throw new Error('prepare() must run before rendering Film.');
  }

  const voice = voiceBundle;
  const cues = cueFrames;
  const score = sfxScore;
  const totalFrames = voice.plan.durationInFrames;

  const chapters = voice.plan.scenes.map((s) => ({
    id: s.id,
    name: SCENE_META[s.id as SceneId]?.title ?? s.id,
    from: s.from,
    durationInFrames: s.durationInFrames,
  }));

  // BGM plays steadily without voice ducking — ONLY dips gently during S4 sonar sound, never mutes!
  const sonarDipStart = Math.max(1, cues.s4PingEmitFrame - 10);
  const sonarDipPeak = cues.s4PingEmitFrame + 4;
  const sonarHoldEnd = Math.min(totalFrames - 20, cues.s4MatchCutFrame + 24);
  const sonarRecoverEnd = Math.min(totalFrames - 4, sonarHoldEnd + 18);

  const bgmVolume = frameKeyframes(
    [
      { frame: 0, value: 0.22 },
      { frame: sonarDipStart, value: 0.22 },
      { frame: sonarDipPeak, value: 0.08, easing: 'ease-out-cubic' },
      { frame: sonarHoldEnd, value: 0.08 },
      { frame: sonarRecoverEnd, value: 0.22, easing: 'ease-in-out-cubic' },
      { frame: totalFrames, value: 0.22 },
    ],
    { fps: FPS },
  );

  return (
    <Composition
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={totalFrames}
      lang="ja-JP"
      fontFallback="loaded"
      chapters={chapters}
    >
      <Assets>
        <Font src="./fonts/inter.css" />
        <Font src="./fonts/fonts.css" />
      </Assets>

      {/* 7 Scenes timed directly from VOICEVOX narration */}
      <Sequence {...cues.s1}>
        <Scene1Hook cues={cues} />
      </Sequence>
      <Sequence {...cues.s2}>
        <Scene2WhatIsPing cues={cues} />
      </Sequence>
      <Sequence {...cues.s3}>
        <Scene3WhoMadeIt cues={cues} />
      </Sequence>
      <Sequence {...cues.s4}>
        <Scene4SonarOrigin cues={cues} />
      </Sequence>
      <Sequence {...cues.s5}>
        <Scene5AcronymTruth cues={cues} />
      </Sequence>
      <Sequence {...cues.s6}>
        <Scene6VerbAndChat cues={cues} />
      </Sequence>
      <Sequence {...cues.s7}>
        <Scene7Outro cues={cues} />
      </Sequence>

      {/* Persistent Shorts-safe HUD: Q-tag, Subtitles, Primary Source Credits */}
      <QTagHud voice={voice} />
      <SubtitleHud voice={voice} />
      <CreditHud voice={voice} />

      {/* Voice Audio Clips (no portraits) */}
      {voice.plan.lines.map((planned) => (
        <Sequence
          key={planned.id}
          from={planned.from}
          durationInFrames={planned.durationInFrames}
        >
          {planned.line.audio ? (
            <Audio src={planned.line.audio} volume={planned.line.volume ?? 1} />
          ) : null}
        </Sequence>
      ))}

      {/* Series BGM: Aha! (no general voice ducking; gently dips only for S4 sonar ping) */}
      <Audio
        src="./assets/Aha!.mp3"
        loop
        volume={bgmVolume}
        fadeIn={0.35}
        fadeOut={1.4}
      />

      {/* Procedural SFX timed directly from cues */}
      <ScoreAudio score={score} volume={0.85} />

      {/* Preview / --debug-guides vertical-social safe area overlay */}
      <DebugOverlay safeArea="vertical-social" />
    </Composition>
  );
}
