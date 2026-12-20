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
import { Circle, Line } from '@celesta.studio/shapes';
import { CrtBackdrop, TerminalCursorLine } from '../components/TerminalPrimitives';
import type { CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH } from '../theme';

const RFC792_EXCERPT: readonly { text: string; kind: 'doc' | 'title' | 'diagram' | 'highlight' }[] = [
  { text: 'Network Working Group — J. Postel (ISI)', kind: 'doc' },
  { text: 'Request for Comments: 792   |   September 1981', kind: 'doc' },
  { text: '', kind: 'doc' },
  { text: 'INTERNET CONTROL MESSAGE PROTOCOL', kind: 'title' },
  { text: 'DARPA Internet Program Protocol Specification', kind: 'doc' },
  { text: '', kind: 'doc' },
  { text: 'Echo or Echo Reply Message', kind: 'title' },
  { text: '  0                   1                   2', kind: 'diagram' },
  { text: '  0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0', kind: 'diagram' },
  { text: ' +-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+', kind: 'diagram' },
  { text: ' |   Type (8/0)  |    Code (0)   | Checksum |', kind: 'diagram' },
  { text: ' +-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+', kind: 'diagram' },
  { text: ' |          Identifier           | Sequence |', kind: 'diagram' },
  { text: ' +-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+', kind: 'diagram' },
  { text: '', kind: 'doc' },
  { text: 'Type:', kind: 'highlight' },
  { text: '  8 for echo message;', kind: 'highlight' },
  { text: '  0 for echo reply message.', kind: 'highlight' },
  { text: 'Description:', kind: 'title' },
  { text: '  The data received in the echo message', kind: 'doc' },
  { text: '  must be returned in the echo reply.', kind: 'doc' },
];

export function Scene2WhatIsPing({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s2Start = cues.s2.from;
  const dur = cues.s2.durationInFrames;

  const reqLocal = cues.s2ReqFrame - s2Start;
  const repLocal = cues.s2RepFrame - s2Start;
  const timeLocal = cues.s2TimeLineFrame - s2Start;
  const rfcLocal = cues.s2RfcEnterFrame - s2Start;
  const searchLocal = cues.s2SearchTypeStart - s2Start;
  const zeroLocal = cues.s2ZeroHitsFrame - s2Start;

  // Match-cut zoom-out from S1 terminal into Left Computer box
  const pullOut = interpolate(frame, [0, 20], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hostBEnter = interpolate(frame, [10, 26], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Packet 1: Echo Request (Type 8) Left -> Right
  const reqTravel = interpolate(frame, [reqLocal, reqLocal + 28], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Packet 2: Echo Reply (Type 0) Right -> Left
  const repTravel = interpolate(frame, [repLocal, repLocal + 28], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const idleCycle =
    frame > timeLocal + 16 && frame < rfcLocal ? ((frame - timeLocal) % 44) / 44 : -1;

  // Live appending RTT samples after first arrival
  const rttSamples = [12.4, 11.8, 12.3, 11.5, 13.1, 12.0, 11.7];
  const liveSeqCount =
    frame < timeLocal ? 2 : Math.min(rttSamples.length, 3 + Math.floor((frame - timeLocal) / 44));

  // Green scanner bar sweeping smoothly over RFC 792 while searching for "ping"
  const scanP = interpolate(frame, [searchLocal, zeroLocal], [0, 1], {
    easing: Easings.easeInOutSine,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const searchShakeX =
    frame >= zeroLocal && frame <= zeroLocal + 12
      ? Math.sin((frame - zeroLocal) * 2.5) * (12 - (frame - zeroLocal)) * 0.9
      : 0;

  const rttLineP = interpolate(frame, [timeLocal, timeLocal + 14], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Part 2: RFC 792 document slides up while schematic fades out completely
  const rfcEnter = interpolate(frame, [rfcLocal, rfcLocal + 22], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rfcScrollY = interpolate(frame, [rfcLocal + 14, dur], [30, -8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Search box typing "ping"
  const searchChars =
    frame < searchLocal ? 0 : Math.min(4, Math.floor((frame - searchLocal) / 4) + 1);
  const searchQuery = 'ping'.slice(0, searchChars);
  const zeroP = interpolate(frame, [zeroLocal, zeroLocal + 14], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Active-subject tracking camera! Follows packet right -> follows reply left -> zooms onto RTT -> glides RFC 792 -> punches onto 0 hits
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx - 80, y: SAFE.top + 380, zoom: 1.24, rotation: -0.6 } },
      {
        frame: Math.max(24, reqLocal - 4),
        value: { x: SAFE.cx - 40, y: SAFE.top + 430, zoom: 1.06, rotation: 0 },
        easing: Easings.easeInOutCubic,
      },
      // Follow Echo Request (Type 8) sweeping right toward Host B
      {
        frame: reqLocal + 28,
        value: { x: SAFE.cx + 150, y: SAFE.top + 370, zoom: 1.32, rotation: 1.0 },
        easing: Easings.easeInOutExpo,
      },
      // Follow Echo Reply (Type 0) sweeping left back to Host A
      {
        frame: repLocal + 28,
        value: { x: SAFE.cx - 140, y: SAFE.top + 390, zoom: 1.32, rotation: -1.0 },
        easing: Easings.easeInOutExpo,
      },
      // Push down & zoom onto the live terminal `time=12.3 ms` arrival line
      {
        frame: timeLocal + 16,
        value: { x: SAFE.cx, y: SAFE.top + 790, zoom: 1.28, rotation: 0.4 },
        easing: Easings.easeOutExpo,
      },
      // Gently drift out to show whole network + terminal while zunda comments
      {
        frame: Math.max(timeLocal + 32, rfcLocal - 6),
        value: { x: SAFE.cx, y: SAFE.top + 560, zoom: 1.02, rotation: -0.3 },
        easing: Easings.easeInOutSine,
      },
      // Frame RFC 792 close-up over the Echo diagram
      {
        frame: rfcLocal + 24,
        value: { x: SAFE.cx, y: SAFE.top + 660, zoom: 1.16, rotation: -0.5 },
        easing: Easings.easeOutExpo,
      },
      // Pan up and zoom onto `FIND IN RFC 792: ping` as it types
      {
        frame: Math.max(rfcLocal + 30, searchLocal + 14),
        value: { x: SAFE.cx - 20, y: SAFE.top + 360, zoom: 1.24, rotation: 0.4 },
        easing: Easings.easeInOutCubic,
      },
      // Pull slightly to frame both `0 件` red alert and the red stamp on RFC 792
      {
        frame: Math.max(searchLocal + 20, zeroLocal + 16),
        value: { x: SAFE.cx, y: SAFE.top + 520, zoom: 1.12, rotation: -0.4 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: dur,
        value: { x: SAFE.cx, y: SAFE.top + 540, zoom: 1.15, rotation: 0 },
        easing: Easings.linear,
      },
    ],
    { fps: FPS },
  );

  // Host A box coordinates interpolate from full-width terminal to left node
  const hostAX = interpolate(pullOut, [0, 1], [SAFE.left, SAFE.left + 4]);
  const hostAY = interpolate(pullOut, [0, 1], [SAFE.top + 80, SAFE.top + 188]);
  const hostAW = interpolate(pullOut, [0, 1], [SAFE.width, 304]);
  const hostAH = interpolate(pullOut, [0, 1], [540, 256]);

  const wireY = hostAY + hostAH / 2;
  const wireX1 = hostAX + hostAW;
  const wireX2 = SAFE.right - 308;

  const schematicOpacity = interpolate(rfcEnter, [0, 0.75], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      <CrtBackdrop scanlineOpacity={0.2} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* PART 1: Two-computer ICMP Echo schematic */}
        {schematicOpacity > 0.01 && (
          <Group opacity={schematicOpacity} y={interpolate(rfcEnter, [0, 1], [0, -70])}>
            {/* Wire between Host A and Host B */}
            <Group opacity={hostBEnter}>
              <Line
                x1={wireX1}
                y1={wireY - 14}
                x2={wireX2}
                y2={wireY - 14}
                stroke={COLORS.crtBorder}
                strokeWidth={4}
                dash={[10, 8]}
                dashOffset={-frame * 1.4}
              />
              <Line
                x1={wireX1}
                y1={wireY + 14}
                x2={wireX2}
                y2={wireY + 14}
                stroke={COLORS.crtBorder}
                strokeWidth={4}
                dash={[10, 8]}
                dashOffset={frame * 1.4}
              />
            </Group>

            {/* Host A (LOCAL) */}
            <Group x={hostAX} y={hostAY}>
              <Rect
                width={hostAW}
                height={hostAH}
                fill="#0A1A10F2"
                stroke={COLORS.phosphor}
                strokeWidth={3}
              />
              <Rect width={hostAW} height={40} fill="#143522" />
              <Text
                x={16}
                y={20}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={19}
                fontWeight={700}
                color={COLORS.phosphorBright}
              >
                HOST A (LOCAL)
              </Text>
              <Text
                x={16}
                y={68}
                fontFamily={FONTS.latin}
                fontSize={21}
                fontWeight={600}
                color={COLORS.phosphor}
              >
                $ ping example.com
              </Text>
              <Text
                x={16}
                y={108}
                fontFamily={FONTS.sans}
                fontSize={22}
                fontWeight={700}
                color={COLORS.phosphorMuted}
              >
                自分の端末
              </Text>
            </Group>

            {/* Host B (SERVER) */}
            <Group
              x={SAFE.right - 308 + interpolate(hostBEnter, [0, 1], [120, 0])}
              y={SAFE.top + 188}
              opacity={hostBEnter}
            >
              <Rect
                width={304}
                height={256}
                fill="#0A1A10F2"
                stroke={repTravel > 0.02 && repTravel < 0.98 ? COLORS.terminalAmber : COLORS.phosphor}
                strokeWidth={3}
              />
              <Rect width={304} height={40} fill="#143522" />
              <Text
                x={16}
                y={20}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={19}
                fontWeight={700}
                color={COLORS.phosphorBright}
              >
                HOST B (SERVER)
              </Text>
              <Text
                x={16}
                y={68}
                fontFamily={FONTS.latin}
                fontSize={21}
                fontWeight={600}
                color={COLORS.terminalAmber}
              >
                example.com
              </Text>
              <Text
                x={16}
                y={108}
                fontFamily={FONTS.sans}
                fontSize={22}
                fontWeight={700}
                color={COLORS.phosphorMuted}
              >
                相手のサーバー
              </Text>
              <Text
                x={16}
                y={198}
                fontFamily={FONTS.latin}
                fontSize={18}
                fontWeight={700}
                color={COLORS.phosphor}
              >
                STATUS: ALIVE
              </Text>
              {/* Live pulsing heartbeat indicator LED */}
              <Circle
                x={206}
                y={208}
                anchorX={0.5}
                anchorY={0.5}
                radius={6 + Math.sin(frame * 0.25) * 2}
                fill={COLORS.phosphor}
              />
            </Group>

            {/* Echo Request Packet (Type 8) -> */}
            {reqTravel > 0 && (
              <Group>
                <Circle
                  x={interpolate(reqTravel, [0, 1], [wireX1 + 12, wireX2 - 12])}
                  y={wireY - 14}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={15}
                  fill={COLORS.phosphor}
                  glow={{ color: COLORS.phosphor, blur: 16 }}
                />
                <Group x={SAFE.cx} y={wireY - 172}>
                  <Rect
                    x={-172}
                    y={-34}
                    width={344}
                    height={68}
                    fill="#0D2618F2"
                    stroke={COLORS.phosphor}
                    strokeWidth={2}
                  />
                  <Text
                    x={0}
                    y={-8}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.sans}
                    fontSize={24}
                    fontWeight={800}
                    color={COLORS.phosphorBright}
                  >
                    エコー要求 →
                  </Text>
                  <Text
                    x={0}
                    y={18}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.latin}
                    fontSize={18}
                    fontWeight={700}
                    color={COLORS.phosphor}
                  >
                    ICMP Type 8
                  </Text>
                </Group>
              </Group>
            )}

            {/* Echo Reply Packet (Type 0) <- */}
            {repTravel > 0 && (
              <Group>
                <Circle
                  x={interpolate(repTravel, [0, 1], [wireX2 - 12, wireX1 + 12])}
                  y={wireY + 14}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={15}
                  fill={COLORS.terminalAmber}
                  glow={{ color: COLORS.terminalAmber, blur: 16 }}
                />
                <Group x={SAFE.cx} y={wireY + 172}>
                  <Rect
                    x={-172}
                    y={-34}
                    width={344}
                    height={68}
                    fill="#221C0BF2"
                    stroke={COLORS.terminalAmber}
                    strokeWidth={2}
                  />
                  <Text
                    x={0}
                    y={-8}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.sans}
                    fontSize={24}
                    fontWeight={800}
                    color="#FFF8E1"
                  >
                    ← エコー応答
                  </Text>
                  <Text
                    x={0}
                    y={18}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONTS.latin}
                    fontSize={18}
                    fontWeight={700}
                    color={COLORS.terminalAmber}
                  >
                    ICMP Type 0
                  </Text>
                </Group>
              </Group>
            )}

            {/* Ambient continuous ping pulse with soft arrival ripple */}
            {idleCycle >= 0 && (
              <Group>
                <Circle
                  x={
                    idleCycle < 0.5
                      ? interpolate(idleCycle * 2, [0, 1], [wireX1 + 10, wireX2 - 10])
                      : interpolate((idleCycle - 0.5) * 2, [0, 1], [wireX2 - 10, wireX1 + 10])
                  }
                  y={idleCycle < 0.5 ? wireY - 14 : wireY + 14}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={11}
                  fill={idleCycle < 0.5 ? COLORS.phosphor : COLORS.terminalAmber}
                  glow={{ color: idleCycle < 0.5 ? COLORS.phosphor : COLORS.terminalAmber, blur: 12 }}
                />
                {/* Expanding receive ring at Host B / Host A on packet turn-around */}
                <Circle
                  x={idleCycle < 0.5 ? wireX1 + 8 : wireX2 - 8}
                  y={wireY}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={10 + (idleCycle % 0.5) * 60}
                  stroke={idleCycle < 0.5 ? COLORS.phosphor : COLORS.terminalAmber}
                  strokeWidth={2}
                  opacity={1 - (idleCycle % 0.5) * 2}
                />
              </Group>
            )}

            {/* Terminal Response Output Box below schematic with live rolling RTT bar chart */}
            <Group x={SAFE.left + 4} y={SAFE.top + 618} opacity={pullOut}>
              <Rect
                width={SAFE.width - 8}
                height={336}
                fill="#07120CF2"
                stroke={COLORS.crtBorder}
                strokeWidth={2}
              />
              <Text
                x={24}
                y={28}
                fontFamily={FONTS.latin}
                fontSize={20}
                fontWeight={700}
                color={COLORS.phosphorMuted}
              >
                TERMINAL OUTPUT — RTT MONITOR
              </Text>
              {/* Live mini RTT sparkline bars on top right */}
              <Group x={SAFE.width - 210} y={20}>
                {rttSamples.slice(0, liveSeqCount).map((ms, idx) => {
                  const barH = Math.round(((ms - 9) / 5) * 32);
                  return (
                    <Rect
                      key={`bar_${idx}`}
                      x={idx * 24}
                      y={34 - barH}
                      width={16}
                      height={barH}
                      fill={idx === liveSeqCount - 1 ? COLORS.terminalAmber : COLORS.phosphor}
                    />
                  );
                })}
              </Group>
              <Line
                x1={24}
                y1={64}
                x2={SAFE.width - 32}
                y2={64}
                stroke={COLORS.crtBorder}
                strokeWidth={1.5}
              />
              <Text
                x={24}
                y={84}
                fontFamily={FONTS.latin}
                fontSize={23}
                fontWeight={600}
                color={COLORS.phosphor}
              >
                {`64 bytes from example.com: seq=${Math.max(1, liveSeqCount - 2)} time=${rttSamples[Math.max(0, liveSeqCount - 3)].toFixed(1)} ms`}
              </Text>
              <Text
                x={24}
                y={124}
                fontFamily={FONTS.latin}
                fontSize={23}
                fontWeight={600}
                color={COLORS.phosphor}
              >
                {`64 bytes from example.com: seq=${Math.max(2, liveSeqCount - 1)} time=${rttSamples[Math.max(1, liveSeqCount - 2)].toFixed(1)} ms`}
              </Text>

              {rttLineP > 0 && (
                <Group y={164} opacity={rttLineP}>
                  <Rect x={14} y={-6} width={SAFE.width - 36} height={48} fill="#143822" />
                  <Text
                    x={24}
                    y={4}
                    fontFamily={FONTS.latin}
                    fontSize={24}
                    fontWeight={700}
                    color={COLORS.phosphorBright}
                  >
                    {`64 bytes from example.com: seq=${liveSeqCount} `}
                    <Span color={COLORS.terminalAmber}>{`time=${rttSamples[liveSeqCount - 1].toFixed(1)} ms`}</Span>
                  </Text>
                  <Text
                    x={24}
                    y={70}
                    fontFamily={FONTS.sans}
                    fontSize={27}
                    fontWeight={800}
                    color={COLORS.terminalAmber}
                  >
                    往復時間（RTT）＝ 通信の遅れが分かる
                  </Text>
                </Group>
              )}
            </Group>
          </Group>
        )}

        {/* PART 2: RFC 792 Document Scroll + Zero-jitter Search "ping" -> 0 hits */}
        {rfcEnter > 0 && (
          <Group
            x={SAFE.left}
            y={SAFE.top + 96 + interpolate(rfcEnter, [0, 1], [680, 0])}
            opacity={rfcEnter}
          >
            {/* Search bar with recoil shake on 0 hits */}
            <Group x={searchShakeX}>
            <Rect
              x={0}
              y={0}
              width={SAFE.width}
              height={88}
              fill="#0D1F14F5"
              stroke={zeroP > 0.2 ? COLORS.terminalRed : COLORS.phosphor}
              strokeWidth={3}
            />
            <Text
              x={24}
              y={44}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={24}
              fontWeight={700}
              color={COLORS.phosphorMuted}
            >
              FIND IN RFC 792:
            </Text>
            <Rect
              x={270}
              y={16}
              width={296}
              height={56}
              fill="#040B06"
              stroke={COLORS.crtBorder}
              strokeWidth={2}
            />
            {/* Zero-jitter search input cursor */}
            <TerminalCursorLine
              x={288}
              y={54}
              text={searchQuery}
              fontSize={30}
              color={COLORS.phosphorBright}
              cursorColor={COLORS.phosphor}
              cursorVisible={frame >= searchLocal && Math.floor(frame / 8) % 2 === 0}
            />

            {/* 0 MATCHES Red Alert Box */}
            {zeroP > 0 && (
              <Group
                x={590}
                y={14}
                opacity={zeroP}
                scale={interpolate(zeroP, [0, 1], [1.2, 1])}
              >
                <Rect
                  x={0}
                  y={0}
                  width={306}
                  height={60}
                  fill="#8F1D14"
                  stroke={COLORS.terminalRed}
                  strokeWidth={3}
                />
                <Text
                  x={153}
                  y={30}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONTS.sans}
                  fontSize={30}
                  fontWeight={900}
                  color="#FFFFFF"
                >
                  0 件
                </Text>
              </Group>
            )}
            </Group>

            {/* RFC 792 Technical Document Sheet (Serif prose + Monospace ASCII packet diagram) */}
            <Group y={104}>
              <Rect
                width={SAFE.width}
                height={880}
                fill="#F3EFE4"
                stroke={COLORS.paperRule}
                strokeWidth={2}
              />
              <Rect x={0} y={0} width={SAFE.width} height={50} fill="#171C18" />
              <Text
                x={22}
                y={25}
                anchorY={0.5}
                fontFamily={FONTS.docSerif}
                fontSize={21}
                fontWeight={700}
                color="#E8F5EC"
              >
                RFC 792 — Internet Control Message Protocol (Sept. 1981)
              </Text>

              <Group y={64} clip={{ width: SAFE.width, height: 816 }}>
                <Group y={20 + rfcScrollY}>
                  {RFC792_EXCERPT.map((item, i) => {
                    const isDiagram = item.kind === 'diagram';
                    const isHighlight = item.kind === 'highlight';
                    const isTitle = item.kind === 'title';
                    return (
                      <Group key={`${i}_${item.text}`} y={i * 36}>
                        {isHighlight && (
                          <Rect
                            x={22}
                            y={-4}
                            width={SAFE.width - 44}
                            height={34}
                            fill="#D9ECD9"
                          />
                        )}
                        <Text
                          x={36}
                          y={0}
                          fontFamily={isDiagram ? FONTS.latin : FONTS.docSerif}
                          fontSize={isDiagram ? 21 : isTitle ? 24 : 23}
                          fontWeight={isHighlight || isTitle ? 700 : 400}
                          color={COLORS.ink}
                        >
                          {item.text}
                        </Text>
                      </Group>
                    );
                  })}
                </Group>

                {/* Smooth search scanner beam sweeping through RFC 792 */}
                {frame >= searchLocal && frame < zeroLocal + 6 && (
                  <Rect
                    x={0}
                    y={scanP * 760}
                    width={SAFE.width}
                    height={46}
                    fill="#3DF59A26"
                    stroke={COLORS.phosphor}
                    strokeWidth={2}
                  />
                )}

                {zeroP > 0 && (
                  <Group x={SAFE.width / 2} y={530} opacity={zeroP} rotation={-5}>
                    <Rect
                      x={-310}
                      y={-58}
                      width={620}
                      height={116}
                      fill="#F3EFE4F5"
                      stroke={COLORS.stampRed}
                      strokeWidth={5}
                    />
                    <Text
                      x={0}
                      y={0}
                      anchorX={0.5}
                      anchorY={0.5}
                      fontFamily={FONTS.sans}
                      fontSize={42}
                      fontWeight={900}
                      color={COLORS.stampRed}
                    >
                      「ping」は一度も出てこない
                    </Text>
                  </Group>
                )}
              </Group>
            </Group>
          </Group>
        )}
      </Camera>
    </Group>
  );
}
