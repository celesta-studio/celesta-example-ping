import { Camera } from '@celesta.studio/layout';
import {
  Easings,
  Group,
  Rect,
  Text,
  interpolate,
  keyframes,
  useCurrentFrame,
} from '@celesta.studio/react';
import { Circle, Line, Polyline } from '@celesta.studio/shapes';
import { CrtBackdrop, TerminalCursorLine } from '../components/TerminalPrimitives';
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

  const typedLoopChars =
    frame < outroTermLocal + 10
      ? 0
      : Math.min(S7_LOOP_COMMAND.length, Math.floor((frame - (outroTermLocal + 10)) / 3));
  const typedLoopText = S7_LOOP_COMMAND.slice(0, typedLoopChars);
  const outroEchoReady = frame >= outroTermLocal + 10 + S7_LOOP_COMMAND.length * 3 + 6;
  const speakerBounce = cyclePhase >= 0 ? 1 + Math.max(0, 1 - cyclePhase * 3.5) * 0.2 : 1;

  const floorW = SAFE.width;
  const floorH = 684;
  const floorOriginX = SAFE.left;
  const floorOriginY = SAFE.top + 88;
  const speakerX = 172;
  const speakerY = 162;
  const faultX = 730;
  const faultY = 250;

  // Dynamic camera: establishes blueprint -> pushes into speaker -> tracks walking admin -> snaps tight onto LAB B fault -> pulls out for payoff & outro terminal!
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx, y: floorOriginY + 380, zoom: 1.0, rotation: 0 } },
      // Push in onto stereo speaker as 1 Hz pings start
      {
        frame: Math.max(18, floorStartLocal + 20),
        value: { x: floorOriginX + 280, y: floorOriginY + 290, zoom: 1.24, rotation: -0.8 },
        easing: Easings.easeOutExpo,
      },
      // Pan across hallway tracking the walking admin checking Ethernet cables
      {
        frame: Math.max(floorStartLocal + 30, Math.round((floorStartLocal + faultLocal) * 0.55)),
        value: { x: floorOriginX + 470, y: floorOriginY + 410, zoom: 1.28, rotation: 0.5 },
        easing: Easings.easeInOutSine,
      },
      // Hard snap zoom onto the faulty LAB B connector when sound stops!
      {
        frame: faultLocal + 10,
        value: { x: floorOriginX + faultX - 40, y: floorOriginY + faultY + 60, zoom: 1.46, rotation: 1.2 },
        easing: Easings.easeOutExpo,
      },
      // Pull out cleanly for payoff banner & moral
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
      // Smoothly frame closing CRT terminal (aligned with S1 frame 0 for loop!)
      {
        frame: Math.max(moralLocal + 20, outroTermLocal + 18),
        value: { x: WIDTH / 2, y: HEIGHT / 2 - 20, zoom: 1.02, rotation: 0 },
        easing: Easings.easeInOutExpo,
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
      <CrtBackdrop scanlineOpacity={0.22} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* PART 1: Top-down Office Architectural Floorplan */}
        {showPart1 && (
          <Group x={floorOriginX} y={floorOriginY} opacity={floorEnter}>
            <Rect width={floorW} height={48} fill="#112A1B" stroke={COLORS.crtBorder} strokeWidth={2} />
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
                fill="#071610"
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

              {/* Ethernet Bus Cable with live flowing signal dashes while active */}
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

              {/* Central Stereo Speaker pulsing cleanly on every 1 Hz ping */}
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

              {/* Moving Admin Marker Dot with cable-shake activity ring & solid label chip */}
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
            <Rect
              width={SAFE.width}
              height={150}
              fill="#0A1B11F5"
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

        {/* LOOP-BACK OUTRO CUT: Slides cleanly over Part 1 with zero-jitter cursor! */}
        {outroTermP > 0 && (
          <Group
            x={SAFE.left}
            y={SAFE.top + 10 + interpolate(outroTermP, [0, 1], [120, 0])}
            opacity={1}
          >
            <Rect
              x={-80}
              y={-180}
              width={WIDTH}
              height={HEIGHT}
              fill="#060D08"
              opacity={interpolate(outroTermP, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' })}
            />
            <Rect
              width={SAFE.width}
              height={940}
              fill="#07120BFF"
              stroke={COLORS.crtBorder}
              strokeWidth={3}
            />
            <Rect width={SAFE.width} height={46} fill="#112A1B" stroke={COLORS.crtBorder} strokeWidth={2} />
            <Text
              x={22}
              y={23}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={20}
              fontWeight={700}
              color={COLORS.phosphor}
            >
              4.2a BSD UNIX // TTY01 — BRL NETWORK LAB
            </Text>

            {/* Zero-jitter command prompt + live reply line bridging straight into Frame 0 loop */}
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
                y={146}
                fontFamily={FONTS.latin}
                fontSize={21}
                fontWeight={600}
                color={COLORS.phosphor}
              >
                PING example.com (93.184.216.34): 56 data bytes
              </Text>
            )}

            {/* Closing summary + Comment CTA */}
            <Group x={30} y={248}>
              <Text
                x={0}
                y={0}
                fontFamily={FONTS.sans}
                fontSize={52}
                fontWeight={900}
                color={COLORS.terminalAmber}
              >
                名前が先、使い方があと。
              </Text>
              <Text
                x={0}
                y={104}
                maxWidth={SAFE.width - 60}
                fontFamily={FONTS.sans}
                fontSize={36}
                fontWeight={700}
                color="#E8FFF0"
                style={{ lineBreak: 'phrase', lineHeight: 54 }}
              >
                ほかにも「実は略語じゃない」言葉、{'\n'}コメントで教えてください！
              </Text>
            </Group>

            {/* Required closing telop: 出典は概要欄に */}
            <Group x={30} y={780}>
              <Rect
                width={SAFE.width - 60}
                height={98}
                fill="#0E2216"
                stroke={COLORS.phosphor}
                strokeWidth={2.5}
              />
              <Text
                x={(SAFE.width - 60) / 2}
                y={49}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.sans}
                fontSize={36}
                fontWeight={800}
                color={COLORS.phosphorBright}
              >
                出典は概要欄に
              </Text>
            </Group>
          </Group>
        )}
      </Camera>
    </Group>
  );
}
