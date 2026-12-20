import { Group, progress, useCurrentFrame } from '@celesta.studio/react';
import { Line, Path } from '@celesta.studio/shapes';
import { Backdrop, Dust, Ripples, Title, glow, gold, mint, out, shadow, sweep } from '../components/Studio';
import { FONTS } from '../theme';
import type { CueFrames } from '../sfx';
import { Expansion } from './Scene1Hook';

function WaveFront({ age, returning = false }: { age: number; returning?: boolean }) {
  if (age < 0 || age > 44) return null;
  return (
    <Group x={returning ? 851 : 600} y={879} rotation={returning ? 180 : 0} glow={glow}>
      {[0, 5, 10].map((delay) => {
        const p = progress(age, delay, 28);
        const r = 251 * p;
        return p > 0 && p < 1 ? (
          <Path
            key={delay}
            commands={[
              { type: 'moveTo', x: 0.66 * r, y: -0.85 * r },
              { type: 'quadTo', x1: 1.34 * r, y1: 0, x: 0.66 * r, y: 0.85 * r },
            ]}
            stroke={returning ? gold : '#C1FFF9'}
            strokeWidth={8}
            opacity={1 - 0.5 * p}
          />
        ) : null;
      })}
    </Group>
  );
}

export function Sea({ age, hit, zoom = 1 }: { age: number; hit: number; zoom?: number }) {
  return (
    <Group x={540} y={880} scale={zoom}>
      <Group x={-540} y={-880}>
        <Backdrop plate="ocean" />
        <Dust sea />
        <WaveFront age={age} />
        <WaveFront age={hit} returning />
        <Ripples age={hit} x={851} y={879} color={gold} radius={135} duration={20} />
        <Ripples age={hit - 28} x={599} y={879} radius={266} />
      </Group>
    </Group>
  );
}

export function Scene4SonarOrigin({ cues }: { cues: CueFrames }) {
  const f = useCurrentFrame() + cues.s4.from;
  const ping = f - cues.s4PingEmitFrame;
  const hit = f - cues.s4PingHitFrame;
  const cut = f - cues.s4MatchCutFrame;
  const question = f - cues.s4SecondPingFrame;
  const origin = f - cues.s4OriginFrame;
  const reverb = out(origin, 21);
  const match = sweep(cut + 9, 17);
  return (
    <>
      <Sea
        age={origin >= 0 ? origin : ping}
        hit={origin >= 0 ? origin - 28 : hit}
        zoom={1 + 0.18 * out(ping + 35, 145) + 0.24 * match - 0.37 * reverb}
      />
      {ping >= 0 && cut < 0 && (
        <Group x={520} y={510 - 67 * out(ping, 105)} opacity={out(ping, 10) * (1 - match)} shadow={shadow}>
          <Title size={157} font={FONTS.docSerif} color="#FFF1C1">
            SONAR
          </Title>
          <Line
            x1={-321}
            y1={132}
            x2={-321 + 642 * progress(ping, 0, 56)}
            y2={132}
            stroke="#FFF1C1"
            strokeWidth={6}
          />
        </Group>
      )}
      {cut >= -9 && reverb < 1 && (
        <Group opacity={match * (1 - reverb)}>
          <Backdrop plate="terminal" zoom={1.38 - 0.33 * out(cut, 90)} />
          <Group x={540} y={730} glow={glow}>
            <Title y={-157} size={61} color={mint} font={FONTS.latin}>
              $ ping
            </Title>
            <Title
              y={-4}
              size={question >= 0 ? 159 : 95}
              color={question >= 0 ? mint : gold}
              font={FONTS.latin}
            >
              {question >= 0 ? 'PING ?' : '12.3 ms'}
            </Title>
            {question >= 0 ? (
              <Group y={151} scale={0.89 + 0.11 * out(question)}>
                <Expansion strike={origin + 12} />
              </Group>
            ) : (
              <Title y={133} size={49}>
                返事が来るまでの時間
              </Title>
            )}
          </Group>
          <Ripples x={540} y={742} age={question >= 0 ? question : cut} />
        </Group>
      )}
      {origin >= 0 && (
        <Group x={517} y={523} opacity={reverb} shadow={shadow}>
          <Title size={60} y={-117}>
            作者が名付けた由来
          </Title>
          <Title outline size={116} y={29} color={gold}>
            ソナーの音
          </Title>
        </Group>
      )}
    </>
  );
}
