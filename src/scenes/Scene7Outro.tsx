import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Path } from '@celesta.studio/shapes';
import {
  Backdrop,
  Dust,
  Paper,
  Ripples,
  Title,
  glow,
  gold,
  ink,
  mint,
  out,
  shadow,
  sweep,
} from '../components/Studio';
import { TerminalCursorLine } from '../components/TerminalPrimitives';
import { S7_LOOP_COMMAND, type CueFrames } from '../sfx';
import { FONTS, FPS } from '../theme';
import { Sea } from './Scene4SonarOrigin';

function Intro({ age }: { age: number }) {
  return (
    <>
      <Backdrop plate="lab" zoom={1.18 + 0.4 * out(age, 147)} y={0.9 * age} dim={0.37} />
      <Dust />
      <Group x={520} y={852 - 60 * out(age, 124)} shadow={shadow}>
        <Title y={-218} size={46} font={FONTS.docSerif}>
          The Story of the PING Program
        </Title>
        <Line x1={-352} x2={-352 + 704 * out(age, 32)} y1={-142} y2={-142} stroke={gold} strokeWidth={5} />
        <Group opacity={out(age - 28, 21)} scale={0.83 + 0.17 * out(age - 28, 38)}>
          <Title outline size={101} color={gold}>
            最高の ping の話
          </Title>
          <Title size={58} y={164} font={FONTS.docSerif}>
            Mike Muuss
          </Title>
        </Group>
      </Group>
    </>
  );
}

function VoiceSignal({ f, cues }: { f: number; cues: CueFrames }) {
  const age = f - cues.s7SynthFrame;
  const beat = f - cues.s7SpeakerFrame;
  const cycle = beat % FPS;
  const synth = sweep(age - 44, 35);
  return (
    <>
      {beat < 13 && (
        <>
          <Backdrop plate="terminal" zoom={1 + 0.25 * out(age, 125)} />
          <Group x={540} y={755} glow={glow}>
            <Title y={-188} size={46} font={FONTS.latin} color={mint}>
              $ ping example.com
            </Title>
            <Title y={-75} size={53} font={FONTS.latin} color={mint}>
              {'seq=' + Math.floor(age / FPS) + '  time=12.3 ms'}
            </Title>
            <Group opacity={synth}>
              {Array.from({ length: 55 }, (_, i) => {
                const amp =
                  10 +
                  116 *
                    Math.abs(Math.sin(i * 1.1 + age * 0.21)) *
                    Math.exp(-(((i - 27 - 9 * Math.sin(age * 0.13)) / 15) ** 2));
                return (
                  <Rect key={i} x={12 * (i - 27)} y={68} anchorY={0.5} width={7} height={amp} fill={gold} />
                );
              })}
              <Title size={47} y={198}>
                音声合成
              </Title>
            </Group>
          </Group>
        </>
      )}
      {beat >= 0 && (
        <Group opacity={out(beat, 13)}>
          <Group x={540} y={667} scale={1.27 - 0.26 * out(beat, 165) + 0.028 * (1 - out(cycle, 9))}>
            <Group x={-540} y={-667}>
              <Backdrop plate="speaker" />
            </Group>
          </Group>
          <Ripples x={540} y={667} age={cycle} color={gold} duration={22} radius={659} />
          <Group
            x={540}
            y={665}
            scale={0.72 + 0.38 * out(cycle, 7)}
            opacity={1 - out(cycle - 15, 12)}
            shadow={shadow}
          >
            <Title size={128} font={FONTS.docSerif} color="#FFF3B3">
              ping
            </Title>
          </Group>
          <Dust />
        </Group>
      )}
    </>
  );
}

function Connector({ f, cues }: { f: number; cues: CueFrames }) {
  const age = f - cues.s7WireFrame;
  const stop = f - cues.s7FaultFrame;
  const cycle = (f - cues.s7SpeakerFrame) % FPS;
  const shake = stop < 0 ? 3 * Math.sin(age * 0.32) * Math.sin(age * 0.16) : 0;
  const punch = out(stop, 14);
  return (
    <>
      <Group
        x={538 + shake}
        y={866 + shake * 0.45}
        scale={1.1 + 0.16 * out(age, 124) + 0.19 * out(stop, 31)}
      >
        <Group x={-538} y={-866}>
          <Backdrop plate="wire" />
        </Group>
      </Group>
      {stop < 0 ? (
        <Ripples age={cycle} x={535} y={875} duration={23} radius={420} color={gold} />
      ) : (
        <Group shadow={shadow}>
          <Circle
            x={530}
            y={871}
            anchorX={0.5}
            anchorY={0.5}
            radius={211 + 139 * (1 - punch)}
            stroke="#FFDF62"
            strokeWidth={12}
          />
          <Path
            points={[
              [533, 658],
              [533, 535],
              [405, 535],
            ]}
            stroke="#FFDF62"
            strokeWidth={8}
          />
          <Group x={504} y={446} rotation={-3}>
            <Paper w={516} h={143} yellow />
            <Title color={ink} size={73}>
              接触不良
            </Title>
          </Group>
        </Group>
      )}
      <Group x={512} y={1174} shadow={shadow}>
        <Rect x={-361} y={-65} width={722} height={130} fill="#071A19E8" />
        {Array.from({ length: 61 }, (_, i) => {
          const past = f - cues.s7SpeakerFrame - (60 - i);
          const h =
            stop >= 60 - i ? 5 : 6 + 98 * Math.exp(-((past % FPS) / 6)) * Math.abs(Math.sin(past * 2));
          return (
            <Rect
              key={i}
              x={11 * (i - 30)}
              anchorY={0.5}
              width={8}
              height={h}
              fill={stop >= 0 ? gold : mint}
            />
          );
        })}
      </Group>
    </>
  );
}

function Finale({ f, cues }: { f: number; cues: CueFrames }) {
  const payoff = f - cues.s7PayoffFrame;
  const moral = f - cues.s7MoralFrame;
  const end = f - cues.s7OutroTerminalFrame;
  const exit = sweep(f - cues.s7.from - cues.s7.durationInFrames + 54, 53);
  return (
    <>
      {end < 0 ? (
        <>
          <Sea age={payoff % 93} hit={(payoff % 93) - 28} zoom={1 + 0.17 * out(payoff, 196)} />
          <Group x={518} y={495} shadow={shadow}>
            {moral < 0 ? (
              <Group scale={0.72 + 0.28 * out(payoff, 12)}>
                <Title outline size={129} color={gold}>
                  ソナーだ！
                </Title>
              </Group>
            ) : (
              <>
                <Group x={-127} opacity={out(moral)}>
                  <Title size={103}>名前が先、</Title>
                </Group>
                <Group x={41} y={151} opacity={out(moral - 30)}>
                  <Title size={114} color={gold}>
                    使い方があと。
                  </Title>
                </Group>
              </>
            )}
          </Group>
        </>
      ) : (
        <>
          <Backdrop plate="terminal" zoom={1 + 0.16 * (1 - out(end, 40))} />
          <Group x={540} y={753} glow={glow}>
            <TerminalCursorLine
              x={-310}
              y={-206}
              text={S7_LOOP_COMMAND.slice(0, Math.max(0, Math.floor((end - 7) / 3)))}
              fontSize={42}
              cursorVisible={end % 28 < 17}
            />
            <Group opacity={1 - exit} scale={0.86 + 0.14 * out(end - 4, 14)}>
              <Title y={-50} size={79}>
                実は略語じゃない
              </Title>
              <Title y={75} size={97} color={gold}>
                言葉は？
              </Title>
              <Line
                x1={-306}
                x2={-306 + 612 * out(end - 16, 17)}
                y1={169}
                y2={169}
                stroke={mint}
                strokeWidth={6}
              />
              <Title y={226} size={41} color={mint}>
                コメントで教えてね
              </Title>
            </Group>
            <Group opacity={exit}>
              <Title y={-60} size={266} color={mint} font={FONTS.latin}>
                PING
              </Title>
            </Group>
          </Group>
          <Ripples age={end - 6} x={540} y={745} color={gold} radius={840} />
          <Dust />
        </>
      )}
    </>
  );
}

export function Scene7Outro({ cues }: { cues: CueFrames }) {
  const age = useCurrentFrame();
  const f = age + cues.s7.from;
  if (f < cues.s7SynthFrame) return <Intro age={age} />;
  if (f < cues.s7WireFrame) return <VoiceSignal f={f} cues={cues} />;
  if (f < cues.s7PayoffFrame) return <Connector f={f} cues={cues} />;
  return <Finale f={f} cues={cues} />;
}
