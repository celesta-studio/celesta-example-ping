import { Camera } from '@celesta.studio/layout';
import {
  Easings,
  Group,
  Rect,
  Span,
  Text,
  interpolate,
  keyframes,
  spring,
  useCurrentFrame,
} from '@celesta.studio/react';
import { Circle, Line, Polyline } from '@celesta.studio/shapes';
import { DraftingBackdrop, TerminalCursorLine } from '../components/TerminalPrimitives';
import { S7_LOOP_COMMAND, type CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH, opticalCenterX } from '../theme';

// Admin path along hallway checking Ethernet connectors in each room
const WALK_PATH: [number, number][] = [
  [124, 444],
  [292, 444],
  [456, 444],
  [610, 444],
  [730, 310], // Faulty connector in LAB B!
];

function sampleWalk(t: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const segs = WALK_PATH.length - 1;
  const scaled = clamped * segs;
  const idx = Math.min(segs - 1, Math.floor(scaled));
  const frac = scaled - idx;
  const [x1, y1] = WALK_PATH[idx];
  const [x2, y2] = WALK_PATH[idx + 1];
  return [x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac];
}

export function Scene7Outro({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s7Start = cues.s7.from;
  const dur = cues.s7.durationInFrames;

  const floorStartLocal = cues.s7FloorStartFrame - s7Start;
  const faultLocal = cues.s7FaultFrame - s7Start;
  const payoffLocal = cues.s7PayoffFrame - s7Start;
  const moralLocal = cues.s7MoralFrame - s7Start;
  const outroTermLocal = cues.s7OutroTerminalFrame - s7Start;

  const floorEnter = interpolate(frame, [0, 18], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const walkT = interpolate(frame, [floorStartLocal, faultLocal], [0, 1], {
    easing: Easings.easeInOutSine,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const [adminX, adminY] = sampleWalk(walkT);

  const jiggleY =
    frame >= floorStartLocal && frame < faultLocal ? Math.sin(frame * 1.6) * 4 : 0;

  const isBroadcasting = frame >= floorStartLocal && frame < faultLocal;
  const cyclePhase = isBroadcasting ? ((frame - floorStartLocal) % FPS) / FPS : -1;

  const faultP = interpolate(frame, [faultLocal, faultLocal + 16], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const moralP = interpolate(frame, [moralLocal, moralLocal + 18], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const outroTermP = interpolate(frame, [outroTermLocal, outroTermLocal + 18], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const outroAge = Math.max(0, frame - outroTermLocal);
  const typedLoopChars =
    frame < outroTermLocal + 8
      ? 0
      : Math.min(S7_LOOP_COMMAND.length, Math.floor((frame - (outroTermLocal + 8)) / 2.5));
  const typedLoopText = S7_LOOP_COMMAND.slice(0, typedLoopChars);
  const outroEchoReady = frame >= outroTermLocal + 8 + Math.ceil(S7_LOOP_COMMAND.length * 2.5) + 4;
  const outroSeq2Ready = frame >= outroTermLocal + 8 + Math.ceil(S7_LOOP_COMMAND.length * 2.5) + 28;
  const speakerBounce = cyclePhase >= 0 ? 1 + Math.max(0, 1 - cyclePhase * 3.5) * 0.2 : 1;

  // Finale kinetic animations (staggered spring punches, expanding sonar halo, equalizer bars!)
  const line1Pop = spring({
    frame: Math.max(0, outroAge - 4),
    fps: FPS,
    config: { stiffness: 360, damping: 24, mass: 0.8 },
  });
  const line2Pop = spring({
    frame: Math.max(0, outroAge - 14),
    fps: FPS,
    config: { stiffness: 380, damping: 20, mass: 0.75 },
  });
  const finaleUnderlineP = interpolate(outroAge, [16, 36], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaPop = spring({
    frame: Math.max(0, outroAge - 24),
    fps: FPS,
    config: { stiffness: 340, damping: 24, mass: 0.85 },
  });
  const outroRing1 = ((outroAge % 48) / 48);
  const outroRing2 = (((outroAge + 24) % 48) / 48);
  const outroEqBars = [0, 1, 2, 3, 4, 5, 6, 7].map(
    (b) => 6 + Math.abs(Math.sin(frame * 0.24 + b * 0.85)) * 18,
  );

  const floorW = SAFE.width;
  const floorH = 684;
  const floorOriginX = SAFE.left;
  const floorOriginY = SAFE.top + 88;
  const speakerX = 172;
  const speakerY = 162;
  const faultX = 730;
  const faultY = 250;

  // Dynamic camera: establishes blueprint -> pushes into speaker -> tracks walking admin -> snaps onto LAB B fault -> bold punch-in on finale!
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx, y: floorOriginY + 380, zoom: 1.0, rotation: 0 } },
      {
        frame: Math.max(18, floorStartLocal + 20),
        value: { x: floorOriginX + 280, y: floorOriginY + 290, zoom: 1.24, rotation: -0.8 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.max(floorStartLocal + 30, Math.round((floorStartLocal + faultLocal) * 0.55)),
        value: { x: floorOriginX + 470, y: floorOriginY + 410, zoom: 1.28, rotation: 0.5 },
        easing: Easings.easeInOutSine,
      },
      {
        frame: faultLocal + 10,
        value: { x: floorOriginX + faultX - 40, y: floorOriginY + faultY + 60, zoom: 1.46, rotation: 1.2 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.max(faultLocal + 18, payoffLocal + 14),
        value: { x: SAFE.cx, y: floorOriginY + 460, zoom: 1.04, rotation: -0.3 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.max(payoffLocal + 20, moralLocal + 14),
        value: { x: SAFE.cx, y: floorOriginY + 560, zoom: 1.06, rotation: 0 },
        easing: Easings.easeInOutCubic,
      },
      // Finale energetic punch-in then smooth settle to align with Frame 0 loop!
      {
        frame: Math.max(moralLocal + 20, outroTermLocal + 18),
        value: { x: WIDTH / 2, y: HEIGHT / 2 - 40, zoom: 1.08, rotation: -0.5 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.min(dur - 12, outroTermLocal + 60),
        value: { x: WIDTH / 2, y: HEIGHT / 2 - 18, zoom: 1.04, rotation: 0.3 },
        easing: Easings.easeInOutSine,
      },
      {
        frame: dur,
        value: { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1.0, rotation: 0 },
        easing: Easings.easeInOutSine,
      },
    ],
    { fps: FPS },
  );

  const moralText = '名前が先、使い方があと';
  const showPart1 = outroTermP < 0.5;
  const showMoral = moralP > 0 && outroTermP < 0.5;

  return (
    <Group>
      {/* 1983 Engineering Drafting Table with yellow coax Ethernet coil & compass */}
      <DraftingBackdrop dimOpacity={0.22} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* PART 1: Top-down Office Architectural Floorplan */}
        {showPart1 && (
          <Group x={floorOriginX} y={floorOriginY} opacity={floorEnter}>
            {/* Physical paper/blueprint shadow on drafting mat */}
            <Rect x={10} y={12} width={floorW} height={floorH + 48} fill="#020705A0" />

            <Rect width={floorW} height={48} fill="#112A1BF5" stroke={COLORS.crtBorder} strokeWidth={2} />
            <Text
              x={22}
              y={24}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={19}
              fontWeight={700}
              color={COLORS.phosphor}
            >
              FLOOR PLAN // ETHERNET FAULT FINDER (1980s)
            </Text>
            <Text
              x={floorW - 22}
              y={24}
              anchorX={1}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={18}
              fontWeight={700}
              color={faultP > 0.2 ? '#FF8A82' : COLORS.phosphorBright}
            >
              {faultP > 0.2 ? 'SIGNAL: STOPPED' : 'AUDIO: 1 Hz PING'}
            </Text>

            <Group y={48} clip={{ width: floorW, height: floorH }}>
              <Rect
                width={floorW}
                height={floorH}
                fill="#071610F0"
                stroke={COLORS.crtBorder}
                strokeWidth={2}
              />

              {[180, 360, 540, 720].map((gx) => (
                <Line key={`gx_${gx}`} x1={gx} y1={0} x2={gx} y2={floorH} stroke="#123022" strokeWidth={1} />
              ))}
              {[170, 340, 510].map((gy) => (
                <Line key={`gy_${gy}`} x1={0} y1={gy} x2={floorW} y2={gy} stroke="#123022" strokeWidth={1} />
              ))}

              {/* Office Rooms Walls */}
              <Rect x={24} y={24} width={316} height={310} stroke={COLORS.phosphorMuted} strokeWidth={3} />
              <Text x={42} y={44} fontFamily={FONTS.latin} fontSize={18} fontWeight={700} color={COLORS.phosphorMuted}>
                OFFICE / STEREO
              </Text>

              <Rect x={340} y={24} width={236} height={310} stroke={COLORS.phosphorMuted} strokeWidth={3} />
              <Text x={358} y={44} fontFamily={FONTS.latin} fontSize={18} fontWeight={700} color={COLORS.phosphorMuted}>
                CONF A
              </Text>

              <Rect x={576} y={24} width={320} height={310} stroke={COLORS.phosphorMuted} strokeWidth={3} />
              <Text x={594} y={44} fontFamily={FONTS.latin} fontSize={18} fontWeight={700} color={COLORS.phosphorMuted}>
                LAB B
              </Text>

              <Rect x={24} y={334} width={872} height={180} stroke={COLORS.phosphorMuted} strokeWidth={3} />
              <Text x={42} y={482} fontFamily={FONTS.latin} fontSize={18} fontWeight={700} color={COLORS.phosphorMuted}>
                MAIN HALLWAY
              </Text>

              {/* Ethernet Bus Cable with live flowing signal dashes */}
              <Polyline
                points={[
                  [80, 294],
                  [292, 294],
                  [292, 396],
                  [456, 396],
                  [456, 250],
                  [faultX, faultY],
                  [834, 250],
                ]}
                stroke={faultP > 0.2 ? COLORS.terminalRed : COLORS.terminalAmber}
                strokeWidth={5}
                cap="square"
              />
              {isBroadcasting && (
                <Polyline
                  points={[
                    [80, 294],
                    [292, 294],
                    [292, 396],
                    [456, 396],
                    [456, 250],
                    [faultX, faultY],
                    [834, 250],
                  ]}
                  stroke={COLORS.phosphorBright}
                  strokeWidth={3}
                  dash={[16, 28]}
                  dashOffset={-frame * 4}
                />
              )}

              {/* Connector nodes */}
              {[
                [292, 294],
                [456, 396],
                [456, 250],
                [faultX, faultY],
              ].map(([nx, ny], i) => (
                <Rect
                  key={`conn_${i}`}
                  x={nx - 9}
                  y={ny - 9}
                  width={18}
                  height={18}
                  fill={i === 3 && faultP > 0.2 ? COLORS.terminalRed : COLORS.terminalAmber}
                  stroke="#050D08"
                  strokeWidth={2}
                />
              ))}

              {/* Central Stereo Speaker pulsing on every 1 Hz ping */}
              <Group x={speakerX} y={speakerY} scale={speakerBounce}>
                <Rect
                  x={-34}
                  y={-34}
                  width={68}
                  height={68}
                  fill="#143824"
                  stroke={COLORS.phosphor}
                  strokeWidth={3}
                />
                <Circle x={0} y={0} anchorX={0.5} anchorY={0.5} radius={18} stroke={COLORS.phosphorBright} strokeWidth={3} />
                <Circle x={0} y={0} anchorX={0.5} anchorY={0.5} radius={5} fill={COLORS.phosphorBright} />
                <Text
                  x={0}
                  y={52}
                  anchorX={0.5}
                  fontFamily={FONTS.latin}
                  fontSize={16}
                  fontWeight={700}
                  color={COLORS.phosphorBright}
                >
                  SPEAKER
                </Text>
              </Group>

              {/* Expanding 1-second "ping" ripples */}
              {cyclePhase >= 0 && (
                <Group>
                  <Circle
                    x={speakerX}
                    y={speakerY}
                    anchorX={0.5}
                    anchorY={0.5}
                    radius={34 + cyclePhase * 560}
                    stroke={COLORS.phosphor}
                    strokeWidth={4}
                    opacity={1 - cyclePhase}
                  />
                  <Circle
                    x={speakerX}
                    y={speakerY}
                    anchorX={0.5}
                    anchorY={0.5}
                    radius={34 + Math.max(0, cyclePhase - 0.12) * 480}
                    stroke={COLORS.phosphorBright}
                    strokeWidth={2}
                    opacity={Math.max(0, 0.7 - cyclePhase)}
                  />
                  <Text
                    x={speakerX + 46 + cyclePhase * 260}
                    y={speakerY - 22 - cyclePhase * 55}
                    fontFamily={FONTS.latin}
                    fontSize={32}
                    fontWeight={700}
                    color={COLORS.phosphorBright}
                    opacity={1 - cyclePhase}
                  >
                    “ping”
                  </Text>
                  <Text
                    x={speakerX + 36 + cyclePhase * 210}
                    y={speakerY + 34 + cyclePhase * 120}
                    fontFamily={FONTS.latin}
                    fontSize={26}
                    fontWeight={700}
                    color={COLORS.phosphor}
                    opacity={1 - cyclePhase}
                  >
                    “ping”
                  </Text>
                </Group>
              )}

              {/* Moving Admin Marker Dot with cable-shake activity ring */}
              <Group x={adminX} y={adminY + jiggleY}>
                {isBroadcasting && (
                  <Circle
                    x={0}
                    y={0}
                    anchorX={0.5}
                    anchorY={0.5}
                    radius={20 + ((frame * 2) % 24)}
                    stroke={COLORS.terminalAmber}
                    strokeWidth={2}
                    opacity={1 - ((frame * 2) % 24) / 24}
                  />
                )}
                <Circle
                  x={0}
                  y={0}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={17}
                  fill={COLORS.phosphorBright}
                  stroke="#050D08"
                  strokeWidth={3}
                />
                <Rect x={-38} y={22} width={76} height={28} fill="#071610F2" />
                <Text
                  x={0}
                  y={36}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONTS.sans}
                  fontSize={19}
                  fontWeight={800}
                  color="#FFFFFF"
                >
                  管理者
                </Text>
              </Group>

              {/* Fault Found Red Circle & Label */}
              {faultP > 0 && (
                <Group x={faultX} y={faultY} opacity={faultP}>
                  <Circle
                    x={0}
                    y={0}
                    anchorX={0.5}
                    anchorY={0.5}
                    radius={46}
                    stroke={COLORS.terminalRed}
                    strokeWidth={7}
                    scale={interpolate(faultP, [0, 1], [1.45, 1])}
                  />
                  <Rect
                    x={-226}
                    y={-126}
                    width={356}
                    height={62}
                    fill="#8A1C14F5"
                    stroke={COLORS.terminalRed}
                    strokeWidth={3}
                  />
                  <Text
                    x={-48}
                    y={-95}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.sans}
                    fontSize={25}
                    fontWeight={900}
                    color="#FFFFFF"
                  >
                    音が止まった＝故障箇所
                  </Text>
                </Group>
              )}

              {/* Payoff banner */}
              {frame >= payoffLocal && (
                <Group x={24} y={556}>
                  <Rect
                    width={floorW - 48}
                    height={94}
                    fill="#0D2618F5"
                    stroke={COLORS.phosphor}
                    strokeWidth={3}
                  />
                  <Text
                    x={(floorW - 48) / 2}
                    y={47}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.sans}
                    fontSize={36}
                    fontWeight={900}
                    color={COLORS.phosphorBright}
                  >
                    本当に「ソナー」として使った！
                  </Text>
                </Group>
              )}
            </Group>
          </Group>
        )}

        {/* Moral Big Caption: 名前が先、使い方があと */}
        {showMoral && (
          <Group x={SAFE.left} y={SAFE.top + 894} opacity={moralP}>
            <Rect x={8} y={10} width={SAFE.width} height={150} fill="#020705A0" />
            <Rect
              width={SAFE.width}
              height={150}
              fill="#0A1B11F8"
              stroke={COLORS.terminalAmber}
              strokeWidth={4}
            />
            <Text
              x={opticalCenterX(moralText, SAFE.width / 2, 58)}
              y={75}
              anchorX={0.5}
              anchorY={0.5}
              maxWidth={SAFE.width - 36}
              fontFamily={FONTS.sans}
              fontSize={58}
              fontWeight={900}
              color="#FFFDF5"
              style={{ align: 'center', lineBreak: 'phrase' }}
            >
              {moralText}
            </Text>
          </Group>
        )}

        {/* GRAND FINALE: Radiating Sonar Halo + High-Impact Terminal + Interactive BBS Comment CTA */}
        {outroTermP > 0 && (
          <Group>
            {/* Dual expanding sonar radar rings radiating across the 1983 drafting table! */}
            <Group x={SAFE.cx} y={SAFE.top + 520} opacity={outroTermP}>
              <Circle
                x={0}
                y={0}
                anchorX={0.5}
                anchorY={0.5}
                radius={140 + outroRing1 * 560}
                stroke={COLORS.phosphor}
                strokeWidth={5}
                opacity={(1 - outroRing1) * 0.72}
              />
              <Circle
                x={0}
                y={0}
                anchorX={0.5}
                anchorY={0.5}
                radius={140 + outroRing2 * 560}
                stroke={COLORS.terminalAmber}
                strokeWidth={3}
                opacity={(1 - outroRing2) * 0.58}
              />
            </Group>

            {/* Main Finale Terminal Card */}
            <Group
              x={SAFE.left}
              y={SAFE.top + 10 + interpolate(outroTermP, [0, 1], [110, 0])}
            >
              {/* Deep offset shadow onto drafting mat */}
              <Rect x={12} y={14} width={SAFE.width} height={1048} fill="#020705C8" />
              {/* Outer phosphor glow frame */}
              <Rect
                x={-4}
                y={-4}
                width={SAFE.width + 8}
                height={1056}
                stroke={COLORS.phosphor}
                strokeWidth={3}
                opacity={0.75}
              />
              <Rect
                width={SAFE.width}
                height={1048}
                fill="#07130CF5"
                stroke={COLORS.phosphor}
                strokeWidth={3}
              />

              {/* Top CRT Header Bar with animated equalizer */}
              <Rect width={SAFE.width} height={50} fill="#112E1E" stroke={COLORS.crtBorder} strokeWidth={2} />
              <Text
                x={24}
                y={25}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={20}
                fontWeight={700}
                color={COLORS.phosphor}
              >
                4.2a BSD UNIX // TTY01 — PING ORIGIN ARCHIVE
              </Text>
              <Group x={SAFE.width - 130} y={25}>
                {outroEqBars.map((h, i) => (
                  <Rect
                    key={`oeq_${i}`}
                    x={i * 12}
                    y={-h / 2}
                    width={7}
                    height={h}
                    fill={i % 2 === 0 ? COLORS.phosphor : COLORS.terminalAmber}
                  />
                ))}
              </Group>

              {/* Zero-jitter loop-back terminal prompt + streaming reply lines */}
              <TerminalCursorLine
                x={30}
                y={114}
                text={typedLoopText}
                fontSize={31}
                color={COLORS.phosphorBright}
                cursorColor={COLORS.phosphor}
                cursorVisible={Math.floor(frame / 10) % 2 === 0}
              />
              {outroEchoReady && (
                <Text
                  x={30}
                  y={144}
                  fontFamily={FONTS.latin}
                  fontSize={20}
                  fontWeight={600}
                  color={COLORS.phosphorMuted}
                >
                  PING example.com (93.184.216.34): 56 data bytes
                </Text>
              )}
              {outroSeq2Ready && (
                <Text
                  x={30}
                  y={176}
                  fontFamily={FONTS.latin}
                  fontSize={20}
                  fontWeight={700}
                  color={COLORS.phosphor}
                >
                  {'64 bytes from 93.184.216.34: icmp_seq=0 '}
                  <Span color={COLORS.terminalAmber}>time=12.4 ms</Span>
                </Text>
              )}

              <Line
                x1={26}
                y1={224}
                x2={SAFE.width - 26}
                y2={224}
                stroke={COLORS.crtBorder}
                strokeWidth={2}
                dash={[10, 6]}
                dashOffset={-frame * 1.4}
              />

              {/* HERO FINALE TYPOGRAPHY: Staggered spring punch + glowing amber accent */}
              <Group x={34} y={260}>
                <Group scale={0.88 + 0.12 * line1Pop} originX={0} originY={36}>
                  <Rect x={0} y={8} width={10} height={56} fill={COLORS.phosphor} />
                  <Text
                    x={26}
                    y={0}
                    fontFamily={FONTS.sans}
                    fontSize={56}
                    fontWeight={900}
                    color="#F4FFF8"
                  >
                    名前が先、
                  </Text>
                </Group>

                <Group y={84} scale={0.84 + 0.16 * line2Pop} originX={0} originY={44}>
                  <Text
                    x={0}
                    y={0}
                    fontFamily={FONTS.sans}
                    fontSize={74}
                    fontWeight={900}
                    color={COLORS.terminalAmber}
                  >
                    使い方があと。
                  </Text>
                  {/* Sweeping double underline */}
                  <Rect
                    x={0}
                    y={96}
                    width={Math.max(8, 540 * finaleUnderlineP)}
                    height={10}
                    fill={COLORS.phosphor}
                  />
                  <Rect
                    x={0}
                    y={112}
                    width={Math.max(4, 340 * finaleUnderlineP)}
                    height={4}
                    fill={COLORS.terminalAmber}
                  />
                </Group>
              </Group>

              {/* INTERACTIVE BBS-STYLE COMMENT CTA CARD */}
              <Group
                x={30}
                y={516 + (1 - ctaPop) * 32}
                scale={0.92 + 0.08 * ctaPop}
                originX={(SAFE.width - 60) / 2}
                originY={124}
              >
                <Rect
                  width={SAFE.width - 60}
                  height={264}
                  fill="#0E2418F5"
                  stroke={COLORS.terminalAmber}
                  strokeWidth={3}
                />
                <Rect width={SAFE.width - 60} height={44} fill="#261F0B" />
                <Circle
                  x={26}
                  y={22}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={7}
                  fill={COLORS.terminalAmber}
                />
                <Text
                  x={48}
                  y={22}
                  anchorY={0.5}
                  fontFamily={FONTS.latin}
                  fontSize={20}
                  fontWeight={700}
                  color={COLORS.terminalAmber}
                >
                  &gt;&gt; COMMENT // NEXT EPISODE REQUEST
                </Text>

                <Text
                  x={28}
                  y={70}
                  maxWidth={SAFE.width - 116}
                  fontFamily={FONTS.sans}
                  fontSize={36}
                  fontWeight={900}
                  color="#F4FFF8"
                  style={{ lineBreak: 'phrase', lineHeight: 54 }}
                >
                  ほかにも<Span color={COLORS.terminalAmber}>「実は略語じゃない」</Span>言葉、{'\n'}コメントで教えてください！
                </Text>

                {/* Animated reply prompt bar inside CTA */}
                <Rect
                  x={28}
                  y={196}
                  width={SAFE.width - 116}
                  height={44}
                  fill="#06120B"
                  stroke={COLORS.crtBorder}
                  strokeWidth={2}
                />
                <Text
                  x={46}
                  y={218}
                  anchorY={0.5}
                  fontFamily={FONTS.latin}
                  fontSize={22}
                  fontWeight={700}
                  color={COLORS.phosphor}
                >
                  &gt; reply: waiting for your comment...
                </Text>
                {[0, 1, 2].map((d) => (
                  <Rect
                    key={`cd_${d}`}
                    x={SAFE.width - 178 + d * 22}
                    y={212 + Math.sin(frame * 0.35 + d * 1.0) * 5}
                    width={10}
                    height={10}
                    fill={COLORS.terminalAmber}
                  />
                ))}
              </Group>

              {/* REQUIRED CLOSING TELOP: 出典は概要欄に */}
              <Group x={30} y={838}>
                <Rect
                  width={SAFE.width - 60}
                  height={104}
                  fill="#102C1CF5"
                  stroke={COLORS.phosphor}
                  strokeWidth={3}
                />
                <Rect x={0} y={0} width={14} height={104} fill={COLORS.phosphor} />
                <Rect x={SAFE.width - 74} y={0} width={14} height={104} fill={COLORS.phosphor} />
                <Text
                  x={(SAFE.width - 60) / 2}
                  y={52}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONTS.sans}
                  fontSize={38}
                  fontWeight={900}
                  color="#F4FFF8"
                >
                  ▼ 出典・一次資料は概要欄に
                </Text>
              </Group>

              {/* Subtle loop indicator */}
              <Text
                x={SAFE.width / 2}
                y={992}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={19}
                fontWeight={700}
                color={COLORS.phosphorMuted}
              >
                LOOPING BACK TO $ ping example.com ...
              </Text>
            </Group>
          </Group>
        )}
      </Camera>
    </Group>
  );
}
