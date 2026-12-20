import { Group, Rect, Span, Text, useCurrentFrame } from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import { TerminalCursorLine } from '../components/TerminalPrimitives';
import { Backdrop, Dust, Stamp, Title, glow, gold, mint, out, shadow, sweep } from '../components/Studio';
import { S1_COMMAND, type CueFrames } from '../sfx';
import { FONTS } from '../theme';

export function Expansion({ strike = -1 }: { strike?: number }) {
  return (
    <Group>
      <Text
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONTS.latin}
        fontWeight={700}
        fontSize={56}
        color="#FFFBE9"
      >
        <Span color={gold}>P</Span>acket <Span color={gold}>IN</Span>ternet <Span color={gold}>G</Span>roper
      </Text>
      {strike >= 0 && (
        <Line
          x1={-388}
          y1={16}
          x2={-388 + 776 * out(strike, 9)}
          y2={16 - 30 * out(strike, 9)}
          stroke="#FF4232"
          strokeWidth={16}
        />
      )}
    </Group>
  );
}

export function Scene1Hook({ cues }: { cues: CueFrames }) {
  const f = useCurrentFrame();
  const strike = f - cues.s1StrikeFrame;
  const zoom = 1 + 0.1 * sweep(f, 90) + 0.16 * out(strike, 9) - 0.19 * sweep(strike - 36, 92);
  return (
    <>
      <Group x={540 + Math.sin(strike * 2) * 12 * (strike >= 0 ? 1 - out(strike) : 0)} y={755} scale={zoom}>
        <Group x={-540} y={-755}>
          <Backdrop plate="terminal" />
        </Group>
        <Group glow={glow}>
          <TerminalCursorLine
            x={-310}
            y={-208}
            text={S1_COMMAND.slice(0, 7 + Math.floor(f / 2))}
            fontSize={42}
            cursorVisible={f < 23 || f % 28 < 16}
          />
          <Title y={-62} size={266} color={mint} font={FONTS.latin}>
            PING
          </Title>
          <Group y={108}>
            <Expansion strike={strike} />
          </Group>
          <Rect x={-347} y={178} width={694} height={2} fill="#6EFDC283" />
          {f > 23 && (
            <Title y={217} size={30} color={mint} font={FONTS.latin}>
              {'icmp_seq=' +
                Math.floor((f - 24) / 30) +
                '   ttl=56   time=' +
                (12 + 0.1 * (Math.floor(f / 30) % 5)).toFixed(1) +
                ' ms'}
            </Title>
          )}
        </Group>
      </Group>
      <Dust />
      {strike < 4 ? (
        <Group x={523} y={1190} rotation={-3} shadow={shadow}>
          <Title outline size={99} color="#FFEDAD">
            略語じゃない？
          </Title>
        </Group>
      ) : (
        <Stamp age={strike - 4} text="作者が否定" width={555} y={1145} />
      )}
    </>
  );
}
