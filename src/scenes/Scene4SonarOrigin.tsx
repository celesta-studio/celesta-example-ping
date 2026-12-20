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
import { Circle, Line, Pie } from '@celesta.studio/shapes';
import { FanfoldPaper } from '../components/TerminalPrimitives';
import type { CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH, opticalCenterX } from '../theme';

export function Scene4SonarOrigin({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s4Start = cues.s4.from;
  const dur = cues.s4.durationInFrames;

  const pingEmitLocal = cues.s4PingEmitFrame - s4Start;
  const pingHitLocal = cues.s4PingHitFrame - s4Start;
  const matchCutLocal = cues.s4MatchCutFrame - s4Start;
  const secondPingLocal = cues.s4SecondPingFrame - s4Start;

  const paperDropP = interpolate(frame, [0, 16], [0, 1], {
    easing: Easings.easeInExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Centered sonar scope
  const cx = SAFE.cx;
  const cy = SAFE.top + 490;
  const maxR = 370;

  const sweepAngle = (frame * 4.2) % 360;

  const outP = interpolate(frame, [pingEmitLocal, pingHitLocal], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const targetAngleRad = (-38 * Math.PI) / 180;
  const targetDist = 280;
  const targetX = cx + Math.cos(targetAngleRad) * targetDist;
  const targetY = cy + Math.sin(targetAngleRad) * targetDist;

  const targetGlow = interpolate(
    frame,
    [pingHitLocal - 3, pingHitLocal + 4, pingHitLocal + 35],
    [0, 1, 0.35],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const returnP = interpolate(frame, [pingHitLocal, matchCutLocal], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const secondPulseP = interpolate(frame, [secondPingLocal, secondPingLocal + 42], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const matchP = interpolate(frame, [matchCutLocal, matchCutLocal + 14], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const captionP = interpolate(frame, [pingEmitLocal + 4, pingEmitLocal + 20], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Dynamic sonar camera: pushes into emitter -> leans toward target blip -> tracks returning echo -> snaps onto terminal match-cut!
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: cx, y: cy + 80, zoom: 0.96, rotation: 0 } },
      {
        frame: pingEmitLocal + 4,
        value: { x: cx, y: cy + 40, zoom: 1.08, rotation: -0.6 },
        easing: Easings.easeOutCubic,
      },
      // Lean toward target blip as outgoing ping hits it
      {
        frame: pingHitLocal + 4,
        value: { x: cx + 70, y: cy - 30, zoom: 1.24, rotation: 1.2 },
        easing: Easings.easeOutExpo,
      },
      // Draw tightly into center right as returning echo converges
      {
        frame: matchCutLocal - 2,
        value: { x: cx, y: cy + 10, zoom: 1.32, rotation: -0.4 },
        easing: Easings.easeInOutCubic,
      },
      // Match-cut snap back to frame both glowing terminal `time=` box AND big caption clearly ABOVE subtitles
      {
        frame: matchCutLocal + 14,
        value: { x: cx, y: cy + 280, zoom: 1.04, rotation: 0.3 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: dur,
        value: { x: cx, y: cy + 265, zoom: 1.07, rotation: 0 },
        easing: Easings.easeInOutSine,
      },
    ],
    { fps: FPS },
  );

  // Continuous post-match-cut live echo log lines + oscilloscope bars so S4 stays kinetic to the end
  const liveEchoRows = [
    '64 bytes from target: icmp_seq=1  time=12.4 ms',
    '64 bytes from target: icmp_seq=2  time=12.1 ms',
    '64 bytes from target: icmp_seq=3  time=12.6 ms',
  ];
  const visibleEchoRows =
    frame < matchCutLocal ? 0 : Math.min(3, 1 + Math.floor((frame - matchCutLocal) / 48));
  const sonarWaveBars = Array.from({ length: 14 }, (_, i) => {
    const wave = Math.abs(Math.sin(frame * 0.16 + i * 0.65));
    return 8 + Math.round(wave * 26);
  });

  return (
    <Group>
      {/* Full-bleed deep sonar chamber backdrop */}
      <Rect
        width={WIDTH}
        height={HEIGHT}
        fill={{
          type: 'radial',
          center: { x: cx, y: cy },
          radius: 980,
          stops: [
            { offset: 0, color: '#092419' },
            { offset: 0.55, color: '#04120C' },
            { offset: 1, color: '#020705' },
          ],
        }}
      />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* Circular Sonar Scope */}
        <Group opacity={interpolate(matchP, [0, 1], [1, 0.28])}>
          <Circle
            x={cx}
            y={cy}
            anchorX={0.5}
            anchorY={0.5}
            radius={maxR}
            fill="#03110B"
            stroke={COLORS.sonarSweep}
            strokeWidth={3}
          />
          {[0.25, 0.5, 0.75].map((ratio) => (
            <Circle
              key={`ring_${ratio}`}
              x={cx}
              y={cy}
              anchorX={0.5}
              anchorY={0.5}
              radius={maxR * ratio}
              stroke={COLORS.sonarRing}
              strokeWidth={2}
            />
          ))}

          <Line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke={COLORS.sonarRing} strokeWidth={1.5} />
          <Line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke={COLORS.sonarRing} strokeWidth={1.5} />

          <Pie
            x={cx}
            y={cy}
            anchorX={0.5}
            anchorY={0.5}
            radius={maxR - 2}
            startAngle={sweepAngle - 42}
            endAngle={sweepAngle}
            fill="#3DF59A2E"
          />
          <Line
            x1={cx}
            y1={cy}
            x2={cx + Math.sin((sweepAngle * Math.PI) / 180) * maxR}
            y2={cy - Math.cos((sweepAngle * Math.PI) / 180) * maxR}
            stroke={COLORS.sonarSweep}
            strokeWidth={3}
          />

          {/* Outgoing ripple */}
          {frame >= pingEmitLocal && frame <= pingHitLocal + 16 && (
            <Circle
              x={cx}
              y={cy}
              anchorX={0.5}
              anchorY={0.5}
              radius={Math.max(4, outP * targetDist)}
              stroke={COLORS.sonarSweep}
              strokeWidth={6}
              opacity={interpolate(outP, [0, 0.85, 1], [0.95, 0.85, 0.2])}
            />
          )}

          {/* Target Blip */}
          <Circle
            x={targetX}
            y={targetY}
            anchorX={0.5}
            anchorY={0.5}
            radius={11 + targetGlow * 5}
            fill={targetGlow > 0.2 ? COLORS.sonarBlip : COLORS.sonarRing}
            opacity={0.4 + targetGlow * 0.6}
            glow={targetGlow > 0.2 ? { color: COLORS.sonarSweep, blur: 18 } : undefined}
          />
          {targetGlow > 0.3 && matchP < 0.15 && (
            <Group x={targetX - 208} y={targetY - 58}>
              <Rect width={200} height={36} fill="#03110BF2" stroke={COLORS.sonarSweep} strokeWidth={1.5} />
              <Text
                x={100}
                y={18}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={19}
                fontWeight={700}
                color={COLORS.sonarBlip}
              >
                TARGET // ECHO
              </Text>
            </Group>
          )}

          {/* Returning ripple converging back to center at matchCutLocal */}
          {frame >= pingHitLocal && frame <= matchCutLocal + 4 && (
            <Circle
              x={cx}
              y={cy}
              anchorX={0.5}
              anchorY={0.5}
              radius={Math.max(6, (1 - returnP) * targetDist)}
              stroke={COLORS.terminalAmber}
              strokeWidth={7}
              opacity={interpolate(returnP, [0, 0.9, 1], [0.95, 1, 0.4])}
            />
          )}

          {/* Second ambient sonar ripple (repeating smoothly every 54 frames after secondPingLocal) */}
          {frame >= secondPingLocal && (
            <Circle
              x={cx}
              y={cy}
              anchorX={0.5}
              anchorY={0.5}
              radius={Math.max(4, (((frame - secondPingLocal) % 54) / 54) * maxR)}
              stroke={COLORS.sonarSweep}
              strokeWidth={3}
              opacity={1 - ((frame - secondPingLocal) % 54) / 54}
            />
          )}

          {/* Keep secondPulseP referenced cleanly for first-pulse boost */}
          {frame >= secondPingLocal && secondPulseP < 1 && (
            <Circle
              x={cx}
              y={cy}
              anchorX={0.5}
              anchorY={0.5}
              radius={Math.max(4, secondPulseP * maxR * 0.72)}
              stroke={COLORS.sonarBlip}
              strokeWidth={2}
              opacity={(1 - secondPulseP) * 0.6}
            />
          )}

          <Circle x={cx} y={cy} anchorX={0.5} anchorY={0.5} radius={9} fill={COLORS.sonarBlip} />

          {matchP < 0.2 && (
            <Text
              x={cx - maxR + 12}
              y={cy + maxR + 30}
              fontFamily={FONTS.latin}
              fontSize={20}
              fontWeight={700}
              color={COLORS.phosphorMuted}
            >
              {`ACTIVE SONAR // BEARING ${String(Math.round(sweepAngle)).padStart(3, '0')}°`}
            </Text>
          )}
        </Group>

        {/* HERO MATCH CUT: Center convergence snaps directly into terminal `time=` line + live waveform! */}
        {matchP > 0 && (
          <Group x={SAFE.left} y={cy - 134} opacity={matchP}>
            <Rect
              x={SAFE.width / 2 - (SAFE.width * matchP) / 2}
              y={0}
              width={Math.max(20, SAFE.width * matchP)}
              height={268}
              fill="#07160DF5"
              stroke={COLORS.phosphor}
              strokeWidth={4}
            />
            <Text
              x={28}
              y={26}
              fontFamily={FONTS.latin}
              fontSize={20}
              fontWeight={700}
              color={COLORS.phosphorMuted}
            >
              ECHO RETURNED → TERMINAL OUTPUT
            </Text>
            {/* Live acoustic sonar waveform bars */}
            <Group x={SAFE.width - 210} y={36}>
              {sonarWaveBars.map((h, i) => (
                <Rect
                  key={`sw_${i}`}
                  x={i * 12}
                  y={-h / 2}
                  width={7}
                  height={h}
                  fill={COLORS.sonarSweep}
                />
              ))}
            </Group>
            {liveEchoRows.slice(0, visibleEchoRows).map((row, idx) => {
              const isLatest = idx === visibleEchoRows - 1;
              return (
                <Text
                  key={row}
                  x={28}
                  y={68 + idx * 38}
                  fontFamily={FONTS.latin}
                  fontSize={24}
                  fontWeight={isLatest ? 700 : 600}
                  color={isLatest ? COLORS.terminalAmber : COLORS.phosphorBright}
                >
                  {row}
                </Text>
              );
            })}
            <Text
              x={28}
              y={204}
              fontFamily={FONTS.sans}
              fontSize={26}
              fontWeight={800}
              color={COLORS.phosphor}
            >
              音の反響時間 ＝ パケットの往復時間
            </Text>
          </Group>
        )}

        {/* Hero Statement (positioned cleanly above subtitle placard) */}
        <Group x={SAFE.left} y={SAFE.top + 885} opacity={captionP}>
          <Rect
            x={0}
            y={0}
            width={SAFE.width}
            height={146}
            fill="#06140DF2"
            stroke={COLORS.sonarSweep}
            strokeWidth={3}
          />
          <Text
            x={opticalCenterX('名前の由来は、ソナーの音', SAFE.width / 2, 58)}
            y={73}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={SAFE.width - 36}
            fontFamily={FONTS.sans}
            fontSize={58}
            fontWeight={900}
            color="#ECFFF4"
            style={{ align: 'center', lineBreak: 'phrase' }}
          >
            名前の由来は、ソナーの音
          </Text>
        </Group>
      </Camera>

      {/* S3 Fanfold paper dropping away at scene start for continuity */}
      {paperDropP < 1 && (
        <Group y={paperDropP * HEIGHT} opacity={1 - paperDropP * 0.4}>
          <FanfoldPaper scrollY={640 + frame * 8} />
        </Group>
      )}
    </Group>
  );
}
