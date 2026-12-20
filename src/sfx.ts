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

  const s1_01 = voice.lineOf('s1_01');
  const s2_02 = voice.lineOf('s2_02');
  const s2_03 = voice.lineOf('s2_03');
  const s2_05 = voice.lineOf('s2_05');
  const s2_06 = voice.lineOf('s2_06');
  const s2_07 = voice.lineOf('s2_07');
  const s3_01 = voice.lineOf('s3_01');
  const s3_02 = voice.lineOf('s3_02');
  const s3_03 = voice.lineOf('s3_03');
  const s3_04 = voice.lineOf('s3_04');
  const s3_05 = voice.lineOf('s3_05');
  const s4_01 = voice.lineOf('s4_01');
  const s4_02 = voice.lineOf('s4_02');
  const s4_03 = voice.lineOf('s4_03');
  const s5_02 = voice.lineOf('s5_02');
  const s5_03 = voice.lineOf('s5_03');
  const s6_01 = voice.lineOf('s6_01');
  const s6_02 = voice.lineOf('s6_02');
  const s6_03 = voice.lineOf('s6_03');
  const s6_04 = voice.lineOf('s6_04');
  const s7_02 = voice.lineOf('s7_02');
  const s7_04 = voice.lineOf('s7_04');
  const s7_05 = voice.lineOf('s7_05');
  const s7_06 = voice.lineOf('s7_06');
  const s7_07 = voice.lineOf('s7_07');

  // S1: red strikeout sweeps across at the end of zunda's opening line
  const s1StrikeFrame = s1_01.from + Math.max(10, s1_01.durationInFrames - 4);

  // S2: echo request & reply + RFC 792 search
  const s2ReqFrame = s2_02.from + 4;
  const s2RepFrame = s2_02.from + Math.round(s2_02.durationInFrames * 0.52);
  const s2TimeLineFrame = s2_03.from + 6;
  const s2RfcEnterFrame = s2_05.from;
  const s2SearchTypeStart = s2_06.from + 6;
  const s2ZeroHitsFrame = s2_07.from + 4;

  // S3: dates, C code printing, 1000-line counter settle, kernel highlight
  const s3StampDecFrame = s3_01.from + 12;
  const s3StampJulFrame = s3_02.from + 8;
  const s3KernelShiftFrame = s3_03.from + Math.round(s3_03.durationInFrames * 0.42);
  const s3CountStartFrame = s3_04.from;
  const s3CountEndFrame = s3_04.from + Math.max(24, s3_04.durationInFrames - 4);
  const s3ShockFrame = s3_05.from;

  // S4: sonar ping emission -> bounce -> match-cut to terminal time= line
  const s4PingEmitFrame = s4_01.from + 10;
  const s4PingHitFrame = s4PingEmitFrame + 28;
  const s4MatchCutFrame = s4_02.from + Math.round(s4_02.durationInFrames * 0.62);
  const s4SecondPingFrame = s4_03.from + 6;

  // S5: RFC 1208 highlighter, Muuss underline, cards converge
  const s5HighlightFrame = s5_02.from + 18;
  const s5UnderlineFrame = s5_03.from + Math.round(s5_03.durationInFrames * 0.65);
  const s5ConvergeFrame = s5_03.from + Math.max(10, s5_03.durationInFrames - 8);

  // S6: RFC 1208 verb scroll, example pop, chat bubble, Jargon File underline
  const s6VerbZoomFrame = s6_01.from + 10;
  const s6ExamplePopFrame = s6_02.from + 6;
  const s6ChatPopFrame = s6_03.from + 8;
  const s6JargonUnderlineFrame = s6_04.from + 22;

  // S7: 1-second floorplan sonar pings, fault found, outro terminal loop
  const s7FloorStartFrame = s7_02.from + 4;
  const s7FaultFrame = s7_04.from + 10;
  const s7PayoffFrame = s7_05.from;
  const s7MoralFrame = s7_06.from;
  const s7OutroTerminalFrame = s7_07.from;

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
    s3KernelShiftFrame,
    s3CountStartFrame,
    s3CountEndFrame,
    s3ShockFrame,
    s4PingEmitFrame,
    s4PingHitFrame,
    s4MatchCutFrame,
    s4SecondPingFrame,
    s5HighlightFrame,
    s5UnderlineFrame,
    s5ConvergeFrame,
    s6VerbZoomFrame,
    s6ExamplePopFrame,
    s6ChatPopFrame,
    s6JargonUnderlineFrame,
    s7FloorStartFrame,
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
    s.program('sonar', 'glock', { gain: 0.9, reverb: 0.72, bright: 0.85 });
    s.program('blip', 'vibes', { gain: 0.6, reverb: 0.45, bright: 0.7 });

    // S1: keyboard typing for `$ ping example.com` + strikeout slash
    const s1Ticks = typewriterFrames(S1_COMMAND, { from: 3, framesPerChar: 2 }).filter(
      (f) => f < total - 2,
    );
    s.ticks(s1Ticks, { sound: 'tick', vel: 0.55, vary: 0.8 });
    s.fx('whoosh', { frame: cues.s1StrikeFrame, dur: 0.35, vel: 0.75 });
    s.fx('thud', { frame: cues.s1StrikeFrame + 4, vel: 0.65 });

    // Chapter transitions (whooshes landing right on scene cuts)
    for (const sceneFrom of [cues.s2.from, cues.s3.from, cues.s5.from, cues.s6.from, cues.s7.from]) {
      if (sceneFrom > 10 && sceneFrom < total) {
        s.fx('whoosh', { frame: sceneFrom, dur: 0.32, reverse: true, vel: 0.52 });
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
    for (let f = cues.s3CountStartFrame; f < cues.s3CountEndFrame; f += 4) {
      printTicks.push(f);
    }
    s.ticks(printTicks, { sound: 'tick', vel: 0.4, vary: 1.2 });
    s.fx('chime', { frame: cues.s3CountEndFrame, vel: 0.65 });
    s.fx('pop', { frame: cues.s3ShockFrame, vel: 0.6, pitch: 5 });

    // S4: Hero Sonar "PING!" + bounce + match-cut terminal arrival
    s.note('sonar', 'A6', { frame: cues.s4PingEmitFrame, dur: 1.1, vel: 0.85 });
    s.note('blip', 'E6', { frame: cues.s4PingHitFrame, dur: 0.5, vel: 0.55 });
    s.note('sonar', 'A6', { frame: cues.s4MatchCutFrame, dur: 0.8, vel: 0.78 });
    s.fx('click', { frame: cues.s4MatchCutFrame, vel: 0.7 });
    s.note('blip', 'A6', { frame: cues.s4SecondPingFrame, dur: 0.6, vel: 0.45 });

    // S5: highlighter sweep + underline + card converge
    s.fx('whoosh', { frame: cues.s5HighlightFrame, dur: 0.25, vel: 0.48, pitch: 6 });
    s.fx('tick', { frame: cues.s5UnderlineFrame, vel: 0.55, pitch: 3 });
    s.fx('whoosh', { frame: cues.s5ConvergeFrame, dur: 0.3, vel: 0.5 });

    // S6: RFC verb zoom, example pop, chat notification ding, Jargon underline
    s.fx('pop', { frame: cues.s6ExamplePopFrame, vel: 0.58, pitch: 3 });
    s.fx('ding', { frame: cues.s6ChatPopFrame, vel: 0.62, pitch: 5 });
    s.fx('tick', { frame: cues.s6JargonUnderlineFrame, vel: 0.55, pitch: 4 });

    // S7: 1-second rhythmic office speaker pings until fault found!
    for (let f = cues.s7FloorStartFrame; f < cues.s7FaultFrame - 8; f += FPS) {
      s.note('sonar', 'G6', { frame: f, dur: 0.35, vel: 0.68 });
    }
    // Fault found — abrupt stop + alert chime
    s.fx('thud', { frame: cues.s7FaultFrame, vel: 0.72, pitch: -2 });
    s.fx('chime', { frame: cues.s7PayoffFrame, vel: 0.65 });

    // Finale flourish: resonant harmonic sonar chord as "名前が先、使い方があと。" hits!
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
