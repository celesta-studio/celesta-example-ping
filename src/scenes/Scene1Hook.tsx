import { Camera } from '@celesta.studio/layout';
import {
  Easings,
  Group,
  Rect,
  Span,
  Text,
  interpolate,
  keyframes,
  useCurrentFrame,
} from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import { CrtBackdrop, TerminalCursorLine } from '../components/TerminalPrimitives';
import { S1_COMMAND, type CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH, opticalCenterX } from '../theme';

const PING_LINES = [
  'PING example.com (93.184.216.34): 56 data bytes',
  '64 bytes from 93.184.216.34: icmp_seq=0 ttl=56 time=12.4 ms',
  '64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=11.9 ms',
  '64 bytes from 93.184.216.34: icmp_seq=2 ttl=56 time=12.7 ms',
  '64 bytes from 93.184.216.34: icmp_seq=3 ttl=56 time=12.1 ms',
  '64 bytes from 93.184.216.34: icmp_seq=4 ttl=56 time=11.6 ms',
  '64 bytes from 93.184.216.34: icmp_seq=5 ttl=56 time=12.8 ms',
  '64 bytes from 93.184.216.34: icmp_seq=6 ttl=56 time=12.0 ms',
  '64 bytes from 93.184.216.34: icmp_seq=7 ttl=56 time=11.8 ms',
];

export function Scene1Hook({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const dur = cues.s1.durationInFrames;
  const strikeLocal = cues.s1StrikeFrame - cues.s1.from;

  // Dynamic camera: Frame 0 establishes full thumbnail -> pushes in on myth typo -> punch-in & slight tilt on strikeout
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1.0, rotation: 0 } },
      {
        frame: Math.max(12, Math.round(strikeLocal * 0.6)),
        value: { x: WIDTH / 2 - 14, y: HEIGHT / 2 - 48, zoom: 1.08, rotation: -0.6 },
        easing: Easings.easeInOutCubic,
      },
      {
        frame: strikeLocal,
        value: { x: WIDTH / 2 - 10, y: HEIGHT / 2 - 42, zoom: 1.1, rotation: -0.4 },
        easing: Easings.linear,
      },
      {
        frame: strikeLocal + 12,
        value: { x: WIDTH / 2 + 12, y: HEIGHT / 2 - 16, zoom: 1.15, rotation: 0.9 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: dur,
        value: { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1.06, rotation: 0.2 },
        easing: Easings.easeInOutSine,
      },
    ],
    { fps: FPS },
  );

  // Command typing: start partially typed at frame 0 so thumbnail is immediately active
  const typedCount = Math.min(S1_COMMAND.length, Math.max(7, Math.floor((frame + 12) / 2)));
  const typedCmd = S1_COMMAND.slice(0, typedCount);
  const cursorOn = Math.floor(frame / 10) % 2 === 0;

  // Continuously stream new ICMP reply lines (rolling 5-line window so terminal stays alive!)
  const totalShown = Math.min(PING_LINES.length, Math.max(1, Math.floor((frame + 10) / 18) + 1));
  const windowLines = totalShown <= 5 ? PING_LINES.slice(0, totalShown) : [PING_LINES[0], ...PING_LINES.slice(totalShown - 4, totalShown)];

  // Subtle live signal meter bars in top terminal bar
  const activityBars = [0, 1, 2, 3, 4].map((b) => 6 + Math.abs(Math.sin(frame * 0.22 + b * 1.1)) * 16);

  // Subtle breathing hover on myth typo before strikeout, then slight recoil tilt after strikeout
  const mythFloatY = Math.sin(frame * 0.08) * 3.5;
  const mythRecoilRot = interpolate(frame, [strikeLocal, strikeLocal + 14], [0, -1.2], {
    easing: Easings.easeOutBack,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Red strikeout animation across "Packet INternet Groper" (0.4s = 12f, easeInOutExpo)
  const strikeP = interpolate(frame, [strikeLocal, strikeLocal + 12], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle impact shake right when strikeout slashes
  const shakeAmount =
    frame >= strikeLocal + 2 && frame <= strikeLocal + 11
      ? interpolate(frame, [strikeLocal + 2, strikeLocal + 11], [10, 0])
      : 0;

  const denyP = interpolate(frame, [strikeLocal + 6, strikeLocal + 18], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const denyScale = interpolate(denyP, [0, 1], [1.28, 1]);

  const headline = 'ping は、略語じゃない？';

  return (
    <Group>
      <CrtBackdrop scanlineOpacity={0.24} />

      <Camera
        x={cam.x}
        y={cam.y}
        zoom={cam.zoom}
        rotation={cam.rotation}
        shake={shakeAmount}
        shakeFrequency={18}
        seed="s1-strike"
      >
        {/* Centered 1983 CRT Terminal Window Frame */}
        <Rect
          x={SAFE.left}
          y={SAFE.top + 10}
          width={SAFE.width}
          height={1100}
          fill="#07120BE4"
          stroke={COLORS.crtBorder}
          strokeWidth={3}
        />
        {/* Terminal top status bar */}
        <Rect
          x={SAFE.left}
          y={SAFE.top + 10}
          width={SAFE.width}
          height={46}
          fill="#112A1B"
          stroke={COLORS.crtBorder}
          strokeWidth={2}
        />
        <Text
          x={SAFE.left + 22}
          y={SAFE.top + 33}
          anchorY={0.5}
          fontFamily={FONTS.latin}
          fontSize={20}
          fontWeight={700}
          color={COLORS.phosphor}
        >
          4.2a BSD UNIX // TTY01 — BRL NETWORK LAB
        </Text>
        <Text
          x={SAFE.right - 22}
          y={SAFE.top + 33}
          anchorX={1}
          anchorY={0.5}
          fontFamily={FONTS.latin}
          fontSize={18}
          fontWeight={600}
          color={COLORS.phosphorMuted}
        >
          1983.12
        </Text>

        {/* Live terminal activity equalizer ticks */}
        <Group x={SAFE.right - 156} y={SAFE.top + 33}>
          {activityBars.map((h, i) => (
            <Rect
              key={`act_${i}`}
              x={i * 10}
              y={-h / 2}
              width={6}
              height={h}
              fill={COLORS.phosphor}
            />
          ))}
        </Group>

        {/* Zero-jitter typed command line with independent block cursor */}
        <TerminalCursorLine
          x={SAFE.left + 30}
          y={SAFE.top + 114}
          text={typedCmd}
          fontSize={31}
          color={COLORS.phosphorBright}
          cursorColor={COLORS.phosphor}
          cursorVisible={cursorOn}
        />

        {/* Rolling live ICMP echo reply stream */}
        {windowLines.map((line, i) => {
          const isNewest = i === windowLines.length - 1 && i > 0;
          return (
            <Group key={line} y={SAFE.top + 146 + i * 34}>
              {isNewest && (
                <Rect x={SAFE.left + 22} y={-2} width={SAFE.width - 44} height={30} fill="#10291A" />
              )}
              <Text
                x={SAFE.left + 30}
                y={0}
                maxWidth={SAFE.width - 60}
                fontFamily={FONTS.latin}
                fontSize={21}
                fontWeight={isNewest ? 700 : 600}
                color={i === 0 ? COLORS.phosphorMuted : isNewest ? COLORS.phosphorBright : COLORS.phosphor}
              >
                {line}
              </Text>
            </Group>
          );
        })}

        {/* Divider line */}
        <Line
          x1={SAFE.left + 26}
          y1={SAFE.top + 342}
          x2={SAFE.right - 26}
          y2={SAFE.top + 342}
          stroke={COLORS.crtBorder}
          strokeWidth={2}
          dash={[8, 6]}
          dashOffset={-frame * 0.8}
        />

        {/* Oversized Myth Typography: PING = Packet INternet Groper */}
        <Group x={SAFE.left + 32} y={SAFE.top + 382 + mythFloatY} rotation={mythRecoilRot}>
          <Text
            x={0}
            y={0}
            fontFamily={FONTS.latin}
            fontSize={92}
            fontWeight={700}
            color={COLORS.phosphor}
            style={{ letterSpacing: 4 }}
          >
            PING =
          </Text>

          <Group y={118}>
            <Text
              x={0}
              y={0}
              fontFamily={FONTS.latin}
              fontSize={54}
              fontWeight={700}
              color={strikeP > 0.5 ? '#B8D4C2' : COLORS.phosphorBright}
              style={{ lineHeight: 72 }}
            >
              <Span color={COLORS.terminalAmber}>P</Span>acket{' '}
              <Span color={COLORS.terminalAmber}>IN</Span>ternet{'\n'}
              <Span color={COLORS.terminalAmber}>G</Span>roper
            </Text>

            {/* Red strikethrough shooting left -> right across both lines */}
            {strikeP > 0 && (
              <Group>
                <Line
                  x1={-10}
                  y1={42}
                  x2={-10 + 560 * strikeP}
                  y2={34}
                  stroke={COLORS.terminalRed}
                  strokeWidth={12}
                  cap="butt"
                />
                <Line
                  x1={-10}
                  y1={114}
                  x2={-10 + 286 * Math.max(0, (strikeP - 0.2) / 0.8)}
                  y2={108}
                  stroke={COLORS.terminalRed}
                  strokeWidth={12}
                  cap="butt"
                />
              </Group>
            )}
          </Group>

          {/* Contradiction Stamp Box */}
          {denyP > 0 && (
            <Group x={368} y={248} opacity={denyP} scale={denyScale} rotation={-4}>
              <Rect
                x={0}
                y={0}
                width={452}
                height={100}
                fill="#240909F2"
                stroke={COLORS.terminalRed}
                strokeWidth={4}
              />
              <Text
                x={226}
                y={50}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.sans}
                fontSize={36}
                fontWeight={900}
                color="#FFE4E2"
              >
                作者「略語じゃない」
              </Text>
            </Group>
          )}
        </Group>

        {/* Big Hook Caption (always visible from Frame 0 as thumbnail hook) */}
        <Group x={SAFE.left} y={SAFE.top + 882}>
          <Rect
            x={0}
            y={0}
            width={SAFE.width}
            height={166}
            fill="#0A1B11F2"
            stroke={strikeP > 0.3 ? COLORS.terminalRed : COLORS.phosphor}
            strokeWidth={4}
          />
          <Text
            x={opticalCenterX(headline, SAFE.width / 2, 64)}
            y={83}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={SAFE.width - 40}
            fontFamily={FONTS.sans}
            fontSize={64}
            fontWeight={900}
            color="#F4FFF8"
            style={{ align: 'center', lineBreak: 'phrase' }}
          >
            {headline}
          </Text>
        </Group>
      </Camera>
    </Group>
  );
}
