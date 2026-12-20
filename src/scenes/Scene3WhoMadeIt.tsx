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
import { Circle, Line } from '@celesta.studio/shapes';
import {
  FanfoldPaper,
  RubberStamp,
  StickyNote,
  TerminalCursorLine,
} from '../components/TerminalPrimitives';
import type { CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, HEIGHT, SAFE, WIDTH } from '../theme';

// Illustrative self-written C-style pseudocode (NOT real ping source code)
const PSEUDO_C_LINES: readonly { line: string; kernel?: boolean }[] = [
  { line: '/* 1983.12 BRL — ICMP echo probe (demo) */' },
  { line: '#include <net/icmp_demo.h>' },
  { line: 'int open_raw_icmp(void) {', kernel: true },
  { line: '  /* kernel raw ICMP layer */', kernel: true },
  { line: '  return bind_proto(ICMP);', kernel: true },
  { line: '}', kernel: true },
  { line: 'void send_echo_probe(int fd, Host dst) {' },
  { line: '  Packet p = { type: 8, code: 0 };' },
  { line: '  p.timestamp = clock_now_ms();' },
  { line: '  raw_transmit(fd, dst, &p);' },
  { line: '}' },
  { line: 'void wait_echo_reply(int fd) {' },
  { line: '  Packet r = raw_receive(fd);' },
  { line: '  if (r.type == 0) print_rtt(r);' },
  { line: '}' },
];

const TOTAL_CODE_CHARS = PSEUDO_C_LINES.reduce((acc, item) => acc + item.line.length + 2, 0);

export function Scene3WhoMadeIt({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s3Start = cues.s3.from;
  const dur = cues.s3.durationInFrames;

  const stampDecLocal = cues.s3StampDecFrame - s3Start;
  const stampJulLocal = cues.s3StampJulFrame - s3Start;
  const kernelLocal = cues.s3KernelShiftFrame - s3Start;
  const countStartLocal = cues.s3CountStartFrame - s3Start;
  const countEndLocal = cues.s3CountEndFrame - s3Start;
  const shockLocal = cues.s3ShockFrame - s3Start;

  // Code reveal starts ONLY when s3_03 begins (AFTER top panel & Mills/Fuzzball explanation!)
  const codeRevealStart = Math.max(stampJulLocal + 30, kernelLocal - 44);

  // Dynamic camera choreography:
  // 1) Beat 1: Tight on Mike Muuss & 1983.12 BRL header
  // 2) Beat 2: Smooth pan onto 1983.07 Dave Mills / Fuzzball panel (large & close-up)
  // 3) Beat 3: Sweep down & zoom IN close-up onto live character-by-character typing C code + OS kernel band
  // 4) Beat 4: Pull cleanly to frame 0->1000 counter + "ひと晩で約1000行" sticky note + punch on "ひと晩なのだ！？"
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx, y: SAFE.top + 480, zoom: 1.06, rotation: -0.5 } },
      {
        frame: Math.max(20, stampJulLocal - 6),
        value: { x: SAFE.cx, y: SAFE.top + 490, zoom: 1.04, rotation: 0.2 },
        easing: Easings.easeInOutSine,
      },
      // Pan smoothly onto 1983.07 Dave Mills / Fuzzball panel (full width visible, zero clipping)
      {
        frame: stampJulLocal + 16,
        value: { x: SAFE.cx, y: SAFE.top + 610, zoom: 1.08, rotation: -0.4 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: codeRevealStart - 6,
        value: { x: SAFE.cx, y: SAFE.top + 625, zoom: 1.1, rotation: 0.3 },
        easing: Easings.easeInOutSine,
      },
      // Smooth cinematic glide down to live character-by-character typing C code + OS Kernel layer
      {
        frame: codeRevealStart + 42,
        value: { x: SAFE.cx, y: SAFE.top + 770, zoom: 1.09, rotation: -0.2 },
        easing: Easings.easeInOutSine,
      },
      {
        frame: Math.max(codeRevealStart + 48, kernelLocal + 28),
        value: { x: SAFE.cx + 8, y: SAFE.top + 800, zoom: 1.11, rotation: 0.25 },
        easing: Easings.easeInOutSine,
      },
      // Pull cleanly to frame 0->1000 counter & overnight sticky note above subtitles
      {
        frame: Math.max(kernelLocal + 34, countStartLocal + 26),
        value: { x: SAFE.cx, y: SAFE.top + 910, zoom: 1.03, rotation: -0.2 },
        easing: Easings.easeInOutSine,
      },
      // Gentle punch-in on "ひと晩なのだ！？"
      {
        frame: Math.max(countStartLocal + 32, shockLocal + 14),
        value: { x: SAFE.cx, y: SAFE.top + 935, zoom: 1.07, rotation: 0.35 },
        easing: Easings.easeOutCubic,
      },
      {
        frame: dur,
        value: { x: SAFE.cx, y: SAFE.top + 985, zoom: 1.06, rotation: 0.1 },
        easing: Easings.linear,
      },
    ],
    { fps: FPS },
  );

  // Gentle continuous downward feed of fanfold paper
  const paperScroll = frame * 0.65;

  // Rubber stamp 1983.12 pop
  const decP = interpolate(frame, [stampDecLocal, stampDecLocal + 10], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 2: Summer 1983 (Dave Mills / Fuzzball) enters crisply
  const julP = interpolate(frame, [stampJulLocal, stampJulLocal + 14], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Animated rule draw under Mike Muuss header
  const headerRuleP = interpolate(frame, [4, 24], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Live Fuzzball echo pulse & shifting millisecond readout during Beat 2
  const fuzzPulse = ((frame * 2.4) % 100) / 100;
  const fuzzRtt = (17.2 + Math.sin(Math.floor(frame / 18) * 1.9) * 3.1).toFixed(1);
  const julSlideY = interpolate(julP, [0, 1], [36, 0]);
  const julStickyPop = interpolate(frame, [stampJulLocal + 10, stampJulLocal + 24], [0, 1], {
    easing: Easings.easeOutBack,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3: Code panel enters cleanly after Mills panel, then types character-by-character!
  const codeEnterP = interpolate(frame, [codeRevealStart, codeRevealStart + 14], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const typedBudget = Math.floor(
    interpolate(frame, [codeRevealStart + 4, countEndLocal - 4], [0, TOTAL_CODE_CHARS], {
      easing: Easings.easeInOutSine,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  // Kernel space color switch on continuous paper
  const kernelP = interpolate(frame, [kernelLocal, kernelLocal + 16], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Line counter 0 -> 1000 with strong easeInOutExpo (fast middle, dramatic slow settle at 1000)
  const countP = interpolate(frame, [countStartLocal, countEndLocal], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineCount = Math.round(countP * 1000);

  const overnightP = interpolate(frame, [countStartLocal + 10, countStartLocal + 24], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shockPulse =
    frame >= shockLocal
      ? interpolate(frame, [shockLocal, shockLocal + 10], [1.08, 1], {
          easing: Easings.easeOutBack,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Code block coordinates on the fanfold world
  const codeBlockTop = SAFE.top + 568;
  const kernelBandTop = codeBlockTop + 2 * 34 - 8;
  const kernelBandHeight = kernelP > 0.01 ? Math.round(144 * kernelP) : 0;

  // Compute per-line visible typed slice & which line currently holds the active typing cursor
  let remainingChars = typedBudget;
  let activeLineIdx = -1;
  const visibleSlices = PSEUDO_C_LINES.map((item, idx) => {
    if (remainingChars <= 0) return '';
    const slice = item.line.slice(0, remainingChars);
    if (remainingChars <= item.line.length + 1 && activeLineIdx === -1) {
      activeLineIdx = idx;
    }
    remainingChars -= item.line.length + 2;
    return slice;
  });

  return (
    <Group>
      {/* Oversized ivory backdrop so camera pan/rotation never exposes dark canvas edges */}
      <Rect width={WIDTH} height={HEIGHT} fill={COLORS.paperBg} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* Oversized ivory sheet + FanfoldPaper inside Camera so sprocket holes move with paper & never overlap text */}
        <Rect x={-400} y={-400} width={WIDTH + 800} height={HEIGHT + 1200} fill={COLORS.paperBg} />
        <FanfoldPaper scrollY={paperScroll} />

        {/* Kernel highlight tint band inside camera space so it locks onto the C code */}
        {codeEnterP > 0.1 && kernelBandHeight > 0 && (
          <Rect
            x={54}
            y={kernelBandTop}
            width={WIDTH - 108}
            height={kernelBandHeight}
            fill={COLORS.kernelTint}
            stroke={COLORS.kernelBlue}
            strokeWidth={3}
          />
        )}

        {/* BEAT 1: Top Header on Continuous Paper: Mike Muuss / BRL */}
        <Group x={SAFE.left + 8} y={SAFE.top + 96}>
          <Text
            x={0}
            y={0}
            fontFamily={FONTS.latin}
            fontSize={22}
            fontWeight={700}
            color={COLORS.inkMuted}
          >
            AUTHOR // BALLISTIC RESEARCH LAB
          </Text>
          <Text
            x={0}
            y={34}
            fontFamily={FONTS.sans}
            fontSize={52}
            fontWeight={900}
            color={COLORS.ink}
          >
            マイク・ミュース
          </Text>
          <Line
            x1={0}
            y1={108}
            x2={(SAFE.width - 16) * headerRuleP}
            y2={108}
            stroke={COLORS.ink}
            strokeWidth={3}
          />
        </Group>

        {/* Date Stamp 1983.12 */}
        {decP > 0 && (
          <RubberStamp
            x={SAFE.right - 266}
            y={SAFE.top + 94}
            label="1983.12"
            sublabel="弾道研究所 (BRL)"
            rotation={-5}
            opacity={decP}
            scale={interpolate(decP, [0, 1], [1.35, 1])}
          />
        )}

        {/* BEAT 2: 1983.07 Dave Mills & Fuzzball Panel */}
        <Group x={SAFE.left + 8} y={SAFE.top + 236 + julSlideY} opacity={julP}>
          <Rect
            x={0}
            y={0}
            width={SAFE.width - 16}
            height={266}
            fill="#F9F6ECEB"
            stroke={COLORS.ink}
            strokeWidth={2.5}
          />
          <RubberStamp
            x={20}
            y={20}
            label="1983.07"
            sublabel="DARPA 会議"
            rotation={-2}
            color={COLORS.kernelBlue}
          />

          {/* Small computer "Fuzzball" vector schematic with live echo pulse */}
          <Group x={316} y={24}>
            <Rect
              x={0}
              y={0}
              width={236}
              height={124}
              fill="#E9E4D5"
              stroke={COLORS.ink}
              strokeWidth={2.5}
            />
            <Rect
              x={14}
              y={14}
              width={208}
              height={60}
              fill="#182B1E"
              stroke={COLORS.ink}
              strokeWidth={2}
            />
            <Text
              x={118}
              y={44}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={21}
              fontWeight={700}
              color={COLORS.phosphor}
            >
              FUZZBALL
            </Text>
            <Rect x={18} y={88} width={16} height={16} fill={COLORS.stampRed} />
            <Rect x={42} y={88} width={16} height={16} fill={COLORS.kernelBlue} />
            <Text
              x={72}
              y={96}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={16}
              fontWeight={700}
              color={COLORS.ink}
            >
              {`RTT ${fuzzRtt}ms`}
            </Text>
            {/* Moving round-trip echo dot */}
            <Line
              x1={236}
              y1={52}
              x2={354}
              y2={52}
              stroke={COLORS.kernelBlue}
              strokeWidth={2.5}
              dash={[6, 5]}
              dashOffset={-frame * 1.2}
            />
            <Circle
              x={
                fuzzPulse < 0.5
                  ? 244 + fuzzPulse * 2 * 102
                  : 346 - (fuzzPulse - 0.5) * 2 * 102
              }
              y={52}
              anchorX={0.5}
              anchorY={0.5}
              radius={7}
              fill={fuzzPulse < 0.5 ? COLORS.stampRed : COLORS.kernelBlue}
            />
          </Group>

          <StickyNote
            x={510}
            y={136}
            width={376}
            title="TRIGGER"
            body="1983年7月　ミルズの話"
            rotation={interpolate(julStickyPop, [0, 1], [-4, 1.8])}
            scale={interpolate(julStickyPop, [0, 1], [0.85, 1])}
          />

          <Text
            x={22}
            y={152}
            maxWidth={460}
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={700}
            color={COLORS.ink}
            style={{ lineBreak: 'phrase', lineHeight: 36 }}
          >
            小型計算機でエコー要求を使い、通信の遅れを計測
          </Text>
        </Group>

        {/* BEAT 3: Live Typing C Pseudocode Listing (appears AFTER Mills panel!) */}
        {codeEnterP > 0 && (
          <Group x={SAFE.left + 8} y={codeBlockTop} opacity={codeEnterP}>
            <Text
              x={0}
              y={-34}
              fontFamily={FONTS.latin}
              fontSize={20}
              fontWeight={700}
              color={COLORS.inkMuted}
            >
              LISTING // 4.2a BSD UNIX (LIVE INPUT DEMO)
            </Text>

            {/* Active dot-matrix printhead guide rail tracking the currently typed line */}
            {activeLineIdx >= 0 && (
              <Group y={activeLineIdx * 34}>
                <Rect
                  x={-8}
                  y={-2}
                  width={SAFE.width}
                  height={32}
                  fill="#B5261B16"
                />
                <Rect
                  x={-8}
                  y={-2}
                  width={6}
                  height={32}
                  fill={COLORS.stampRed}
                />
              </Group>
            )}

            {PSEUDO_C_LINES.map((item, idx) => {
              const text = visibleSlices[idx];
              if (!text && idx !== activeLineIdx) return null;
              const isKernelActive = Boolean(item.kernel) && kernelP > 0.3;
              const isTypingHere = idx === activeLineIdx;
              return (
                <Group key={`code_${idx}`} y={idx * 34}>
                  <Text
                    x={0}
                    y={22}
                    anchorY="baseline"
                    fontFamily={FONTS.latin}
                    fontSize={19}
                    fontWeight={600}
                    color={isKernelActive ? COLORS.kernelBlue : COLORS.inkMuted}
                  >
                    {String((idx + 1) * 10).padStart(4, '0')}
                  </Text>
                  <TerminalCursorLine
                    x={72}
                    y={22}
                    text={text}
                    fontSize={21}
                    fontWeight={isKernelActive ? 700 : 600}
                    color={isKernelActive ? COLORS.kernelBlue : COLORS.ink}
                    cursorColor={isKernelActive ? COLORS.kernelBlue : COLORS.stampRed}
                    cursorVisible={isTypingHere && Math.floor(frame / 5) % 2 === 0}
                  />
                </Group>
              );
            })}

            {/* OS Kernel callout badge */}
            {kernelP > 0 && (
              <Group x={556} y={76} opacity={kernelP}>
                <Rect x={0} y={0} width={340} height={78} fill={COLORS.kernelBlue} />
                <Text
                  x={170}
                  y={24}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONTS.latin}
                  fontSize={17}
                  fontWeight={700}
                  color="#BFE0FF"
                >
                  OS KERNEL LAYER
                </Text>
                <Text
                  x={170}
                  y={54}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONTS.sans}
                  fontSize={23}
                  fontWeight={800}
                  color="#FFFFFF"
                >
                  raw ICMP ソケットも自作
                </Text>
              </Group>
            )}
          </Group>
        )}

        {/* BEAT 4: Line Counter 0 -> 1000 (easeInOutExpo) + Overnight Sticky Note */}
        {frame >= countStartLocal - 8 && (
          <Group x={SAFE.left + 8} y={SAFE.top + 1104} scale={shockPulse} originX={446} originY={64}>
            <Rect
              x={0}
              y={0}
              width={384}
              height={130}
              fill="#171C18F5"
              stroke={COLORS.ink}
              strokeWidth={3}
            />
            <Text
              x={22}
              y={20}
              fontFamily={FONTS.latin}
              fontSize={18}
              fontWeight={700}
              color="#A3E6B8"
            >
              LINE COUNT (C)
            </Text>
            <Text
              x={360}
              y={84}
              anchorX={1}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={64}
              fontWeight={700}
              color={lineCount >= 995 ? COLORS.terminalAmber : '#FFFFFF'}
              style={{ fontFeatures: { tnum: true } }}
            >
              {`${lineCount}`}
            </Text>
            <Text
              x={22}
              y={96}
              fontFamily={FONTS.sans}
              fontSize={22}
              fontWeight={700}
              color="#E8F5EC"
            >
              約
            </Text>

            {overnightP > 0 && (
              <StickyNote
                x={418}
                y={8}
                width={476}
                title="ONE NIGHT"
                body="1983年12月　ひと晩で約1000行"
                rotation={-1.5}
                opacity={overnightP}
                scale={interpolate(overnightP, [0, 1], [0.9, 1])}
              />
            )}
          </Group>
        )}
      </Camera>
    </Group>
  );
}
