import { typewriterFrames } from '@celesta.studio/text';
import { defineScore } from '@celesta-plugin/score';
import type { VoiceBundle } from './script';
import { FPS } from './theme';

export const S1_COMMAND = '$ ping example.com';
export const S7_LOOP_COMMAND = '$ ping example.com';

/**
 * Computes key visual-and-audio cue frames directly from the VOICEVOX dialogue plan
 * so every SE lands on a visible visual event in the exact same frame.
 */
export function computeCueFrames(voice: VoiceBundle) {
  const s1 = voice.sceneRange('s1');
  const s2 = voice.sceneRange('s2');
  const s3 = voice.sceneRange('s3');
  const s4 = voice.sceneRange('s4');
  const s5 = voice.sceneRange('s5');
  const s6 = voice.sceneRange('s6');
  const s7 = voice.sceneRange('s7');

  const line = (id: string) => voice.lineOf(id).from;
  const word = (id: string, chunk: number) => {
    const cue = voice.subtitles.find((c) => c.id === id + '_' + chunk);
    if (!cue) throw new Error('Missing subtitle cue for ' + id);
    return cue.from;
  };

  const s1StrikeFrame = line('s1_02') - 12;
  const s2ReqFrame = line('s2_02') + 4;
  const s2RepFrame = word('s2_02', 1);
  const s2TimeLineFrame = line('s2_03') + 6;
  const s2RfcEnterFrame = line('s2_05');
  const s2SearchTypeStart = line('s2_06') + 6;
  const s2ZeroHitsFrame = word('s2_07', 1);

  const s3StampDecFrame = word('s3_01', 1);
  const s3StampJulFrame = line('s3_02') + 8;
  const s3MillsFrame = word('s3_02', 1);
  const s3DemoFrame = word('s3_02', 2);
  const s3CodeFrame = line('s3_03');
  const s3KernelShiftFrame = word('s3_03', 2);
  const s3CountStartFrame = line('s3_04');
  const s3CountEndFrame = word('s3_04', 2) + 10;
  const s3ShockFrame = line('s3_05');

  const s4PingEmitFrame = line('s4_02') - 12;
  const s4PingHitFrame = s4PingEmitFrame + 28;
  const s4MatchCutFrame = word('s4_02', 3);
  const s4SecondPingFrame = line('s4_03') + 6;
  const s4OriginFrame = word('s4_04', 1);

  const s5GlossaryFrame = line('s5_02');
  const s5HighlightFrame = word('s5_02', 2) - 8;
  const s5EssayFrame = line('s5_03');
  const s5UnderlineFrame = word('s5_03', 3);
  const s5ConvergeFrame = line('s5_04');

  const s6VerbZoomFrame = word('s6_01', 2) - 12;
  const s6ExamplePopFrame = line('s6_02') + 6;
  const s6ChatPopFrame = word('s6_03', 1);
  const s6JargonFrame = line('s6_04');
  const s6JargonUnderlineFrame = word('s6_04', 2);

  const s7SynthFrame = line('s7_02');
  const s7SpeakerFrame = word('s7_02', 3);
  const s7WireFrame = word('s7_03', 2);
  const s7FaultFrame = line('s7_04') + 10;
  const s7PayoffFrame = line('s7_05');
  const s7MoralFrame = line('s7_06');
  const s7OutroTerminalFrame = line('s7_07');

  return {
    s1,
    s2,
    s3,
    s4,
    s5,
    s6,
    s7,
    s1StrikeFrame,
    s2ReqFrame,
    s2RepFrame,
    s2TimeLineFrame,
    s2RfcEnterFrame,
    s2SearchTypeStart,
    s2ZeroHitsFrame,
    s3StampDecFrame,
    s3StampJulFrame,
    s3MillsFrame,
    s3DemoFrame,
    s3CodeFrame,
    s3KernelShiftFrame,
    s3CountStartFrame,
    s3CountEndFrame,
    s3ShockFrame,
    s4PingEmitFrame,
    s4PingHitFrame,
    s4MatchCutFrame,
    s4SecondPingFrame,
    s4OriginFrame,
    s5GlossaryFrame,
    s5HighlightFrame,
    s5EssayFrame,
    s5UnderlineFrame,
    s5ConvergeFrame,
    s6VerbZoomFrame,
    s6ExamplePopFrame,
    s6ChatPopFrame,
    s6JargonFrame,
    s6JargonUnderlineFrame,
    s7SynthFrame,
    s7SpeakerFrame,
    s7WireFrame,
    s7FaultFrame,
    s7PayoffFrame,
    s7MoralFrame,
    s7OutroTerminalFrame,
  };
}

export type CueFrames = ReturnType<typeof computeCueFrames>;

export function buildSfxScore(voice: VoiceBundle, cues: CueFrames) {
  const total = voice.plan.durationInFrames;

  return defineScore({ fps: FPS, durationInFrames: total, seed: 198312 }, (s) => {
    s.master({ gain: 0.72, fadeOut: 0.4, reverb: 0.32 });
    s.program('sonar', 'glock', { gain: 0.67, reverb: 0.68, bright: 0.51 });
    s.program('blip', 'vibes', { gain: 0.6, reverb: 0.45, bright: 0.7 });

    // S1: keyboard typing for `$ ping example.com` + strikeout slash
    const s1Ticks = typewriterFrames(S1_COMMAND.slice(7), { from: 2, framesPerChar: 2 }).filter(
      (f) => f < total - 2,
    );
    s.ticks(s1Ticks, { sound: 'tick', vel: 0.55, vary: 0.8 });
    s.fx('whoosh', { frame: cues.s1StrikeFrame, dur: 0.35, vel: 0.58 });
    s.fx('thud', { frame: cues.s1StrikeFrame + 4, vel: 0.65 });

    // Chapter transitions (whooshes landing right on scene cuts)
    for (const sceneFrom of [cues.s2.from, cues.s3.from, cues.s5.from, cues.s6.from, cues.s7.from]) {
      if (sceneFrom > 10 && sceneFrom < total) {
        s.fx('whoosh', { frame: sceneFrom, dur: 0.32, reverse: true, vel: 0.37 });
      }
    }

    // S2: packet round-trip + RFC 792 search typing + 0 hits alert
    s.fx('pop', { frame: cues.s2ReqFrame, vel: 0.62, pitch: 4 });
    s.fx('pop', { frame: cues.s2RepFrame, vel: 0.65, pitch: 9 });
    s.fx('click', { frame: cues.s2TimeLineFrame, vel: 0.58 });
    s.fx('whoosh', { frame: cues.s2RfcEnterFrame, dur: 0.3, vel: 0.5 });
    const searchTicks = typewriterFrames('ping', { from: cues.s2SearchTypeStart, framesPerChar: 4 });
    s.ticks(searchTicks, { sound: 'tick', vel: 0.6, vary: 0.5 });
    s.fx('thud', { frame: cues.s2ZeroHitsFrame, vel: 0.68, pitch: -4 });
    s.fx('ding', { frame: cues.s2ZeroHitsFrame + 2, vel: 0.42, pitch: -7 });

    // S3: rubber date stamps + dot-matrix printing ticks + kernel shift + 1000 settle
    s.fx('thud', { frame: cues.s3StampDecFrame, vel: 0.62 });
    s.fx('thud', { frame: cues.s3StampJulFrame, vel: 0.62 });
    s.fx('click', { frame: cues.s3KernelShiftFrame, vel: 0.65, pitch: 2 });
    const printTicks: number[] = [];
    for (let f = cues.s3CodeFrame + 17; f < cues.s3CountEndFrame; f += 4) {
      printTicks.push(f);
    }
    s.ticks(printTicks, { sound: 'tick', vel: 0.29, vary: 1.2 });
    s.fx('chime', { frame: cues.s3CountEndFrame, vel: 0.65 });
    s.fx('pop', { frame: cues.s3ShockFrame, vel: 0.6, pitch: 5 });

    // S4: Hero Sonar "PING!" + bounce + match-cut terminal arrival
    s.note('sonar', 'A6', { frame: cues.s4PingEmitFrame, dur: 1.1, vel: 0.85 });
    s.note('blip', 'E6', { frame: cues.s4PingHitFrame, dur: 0.5, vel: 0.55 });
    s.note('sonar', 'A6', { frame: cues.s4MatchCutFrame, dur: 0.73, vel: 0.63 });
    s.fx('click', { frame: cues.s4MatchCutFrame, vel: 0.7 });
    s.note('blip', 'A6', { frame: cues.s4SecondPingFrame, dur: 0.6, vel: 0.45 });

    s.fx('whoosh', { frame: cues.s5GlossaryFrame, reverse: true, dur: 0.35, vel: 0.33 });
    s.fx('whoosh', { frame: cues.s5EssayFrame, reverse: true, dur: 0.28, vel: 0.28, pitch: 3 });
    // S5: highlighter sweep + underline + card converge
    s.fx('whoosh', { frame: cues.s5HighlightFrame, dur: 0.25, vel: 0.48, pitch: 6 });
    s.fx('tick', { frame: cues.s5UnderlineFrame, vel: 0.55, pitch: 3 });
    s.fx('whoosh', { frame: cues.s5ConvergeFrame, dur: 0.3, vel: 0.5 });

    // S6: RFC verb zoom, example pop, chat notification ding, Jargon underline
    s.fx('pop', { frame: cues.s6ExamplePopFrame, vel: 0.58, pitch: 3 });
    s.fx('ding', { frame: cues.s6ChatPopFrame, vel: 0.62, pitch: 5 });
    s.fx('tick', { frame: cues.s6JargonUnderlineFrame, vel: 0.55, pitch: 4 });

    s.fx('tick', { frame: cues.s6VerbZoomFrame, vel: 0.42 });
    s.fx('whoosh', { frame: cues.s6JargonFrame, dur: 0.29, vel: 0.3 });
    // S7: 1-second rhythmic office speaker pings until fault found!
    for (let f = cues.s7SpeakerFrame; f < cues.s7FaultFrame; f += FPS) {
      s.note('sonar', 'G6', { frame: f, dur: 0.29, vel: 0.53 });
    }
    // Fault found — abrupt stop + alert chime
    s.fx('thud', { frame: cues.s7FaultFrame, vel: 0.72, pitch: -2 });
    s.fx('chime', { frame: cues.s7PayoffFrame, vel: 0.65 });

    // Finale flourish: resonant harmonic sonar chord under the final question.
    s.fx('revswell', { frame: cues.s7OutroTerminalFrame + 4, dur: 0.45, vel: 0.55 });
    s.chord('blip', ['A5', 'E6', 'A6'], { frame: cues.s7OutroTerminalFrame + 6, dur: 1.5, vel: 0.72 });
    s.fx('sparkle', { frame: cues.s7OutroTerminalFrame + 16, dur: 0.85, vel: 0.42 });

    // Loop outro typing `$ ping example.com`
    const outroTicks = typewriterFrames(S7_LOOP_COMMAND, {
      from: cues.s7OutroTerminalFrame + 10,
      framesPerChar: 3,
    }).filter((f) => f < total - 2);
    s.ticks(outroTicks, { sound: 'tick', vel: 0.5, vary: 0.6 });
  });
}
