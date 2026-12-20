import { Camera } from '@celesta.studio/layout';
import {
  Easings,
  Group,
  Rect,
  Text,
  interpolate,
  keyframes,
  useCurrentFrame,
  useTextMetrics,
} from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import { CrtBackdrop, StickyNote } from '../components/TerminalPrimitives';
import type { CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, SAFE } from '../theme';

export function Scene5AcronymTruth({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s5Start = cues.s5.from;
  const dur = cues.s5.durationInFrames;

  const hlLocal = cues.s5HighlightFrame - s5Start;
  const ulLocal = cues.s5UnderlineFrame - s5Start;
  const convLocal = cues.s5ConvergeFrame - s5Start;

  const enterL = interpolate(frame, [0, 18], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterR = interpolate(frame, [8, 26], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Yellow highlighter sweep across "Packet internet" then "groper."
  const hlP = interpolate(frame, [hlLocal, hlLocal + 16], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Red ink underline sweep beneath "perhaps we're" then "both right."
  const ulP = interpolate(frame, [ulLocal, ulLocal + 16], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const convP = interpolate(frame, [convLocal, convLocal + 22], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const driftY = Math.sin(frame * 0.055) * 7;
  const driftRotL = Math.sin(frame * 0.04) * 0.6;
  const driftRotR = Math.cos(frame * 0.045) * 0.6;

  const cardW = 468;
  const cardH = 482;

  const leftX =
    interpolate(enterL, [0, 1], [-480, SAFE.left + 4]) + interpolate(convP, [0, 1], [0, 140]);
  const leftY = SAFE.top + 124 + driftY + interpolate(convP, [0, 1], [0, 32]);

  const rightX =
    interpolate(enterR, [0, 1], [SAFE.right + 120, SAFE.right - cardW - 4]) +
    interpolate(convP, [0, 1], [0, -132]);
  const rightY = SAFE.top + 412 - driftY + interpolate(convP, [0, 1], [0, -82]);

  const stickyP = interpolate(frame, [ulLocal - 24, ulLocal - 10], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Exact font metrics for zero-misalignment highlighter (RFC 1208 Serif) & underline (Mike Muuss Cursive)!
  const rfcQuoteStyle = { fontFamily: FONTS.docSerif, fontSize: 28, fontWeight: 700 } as const;
  const rfcLine1M = useTextMetrics('Packet internet', rfcQuoteStyle);
  const rfcLine2M = useTextMetrics('groper.', rfcQuoteStyle);

  const muussQuoteStyle = { fontFamily: FONTS.cursive, fontSize: 42, fontWeight: 700 } as const;
  const muussLine1M = useTextMetrics('“perhaps we\'re', muussQuoteStyle);
  const muussLine2M = useTextMetrics('both right.”', muussQuoteStyle);

  // Camera: gentle editorial focus on left RFC 1208 card -> smooth glide to right Mike Muuss card -> pull back on convergence
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx, y: SAFE.top + 500, zoom: 1.0, rotation: 0 } },
      {
        frame: Math.max(20, hlLocal + 12),
        value: { x: SAFE.cx - 110, y: SAFE.top + 420, zoom: 1.15, rotation: -0.5 },
        easing: Easings.easeInOutSine,
      },
      {
        frame: Math.max(hlLocal + 22, ulLocal - 44),
        value: { x: SAFE.cx - 95, y: SAFE.top + 430, zoom: 1.14, rotation: -0.3 },
        easing: Easings.linear,
      },
      // Smooth slow glide across to Right Mike Muuss card (zero rapid luminance flash)
      {
        frame: ulLocal + 16,
        value: { x: SAFE.cx + 110, y: SAFE.top + 560, zoom: 1.16, rotation: 0.45 },
        easing: Easings.easeInOutSine,
      },
      // Pull out cleanly as both cards converge & overlap at center
      {
        frame: Math.max(ulLocal + 26, convLocal + 28),
        value: { x: SAFE.cx, y: SAFE.top + 540, zoom: 1.03, rotation: 0 },
        easing: Easings.easeInOutSine,
      },
      {
        frame: dur,
        value: { x: SAFE.cx, y: SAFE.top + 530, zoom: 1.06, rotation: -0.2 },
        easing: Easings.linear,
      },
    ],
    { fps: FPS },
  );

  const hl1W = Math.ceil(rfcLine1M.width) + 12;
  const hl2W = Math.ceil(rfcLine2M.width) + 12;
  const hlH = Math.ceil(rfcLine1M.ascent + rfcLine1M.descent) + 6;
  const hlTopOffset = -Math.ceil(rfcLine1M.ascent) - 3;

  return (
    <Group>
      <CrtBackdrop scanlineOpacity={0.18} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* Center vertical split rule */}
        <Line
          x1={SAFE.cx}
          y1={SAFE.top + 86}
          x2={SAFE.cx}
          y2={SAFE.top + 1080}
          stroke={COLORS.crtBorder}
          strokeWidth={2}
          dash={[8, 8]}
          opacity={1 - convP}
        />

        {/* LEFT CARD: RFC 1208 (1991) Glossary Page */}
        <Group
          x={leftX}
          y={leftY}
          rotation={interpolate(convP, [0, 1], [-1.2, -2.4]) + driftRotL}
          opacity={enterL}
        >
          <Rect x={8} y={10} width={cardW} height={cardH} fill="#00000080" />
          <Rect width={cardW} height={cardH} fill="#F3EFE2" stroke="#9EA698" strokeWidth={2} />
          <Rect width={cardW} height={48} fill="#18221B" />
          <Text
            x={20}
            y={24}
            anchorY={0.5}
            fontFamily={FONTS.docSerif}
            fontSize={20}
            fontWeight={700}
            color={COLORS.phosphor}
          >
            RFC 1208 (March 1991) p.13
          </Text>

          <Text
            x={24}
            y={72}
            fontFamily={FONTS.docItalic}
            fontSize={21}
            fontWeight={400}
            color={COLORS.inkMuted}
          >
            A Glossary of Networking Terms
          </Text>
          <Line x1={24} y1={106} x2={cardW - 24} y2={106} stroke="#B8B2A2" strokeWidth={1.5} />

          {/* Code token "ping:" in Monospace; technical definition in Editorial Serif */}
          <Text
            x={24}
            y={144}
            anchorY="baseline"
            fontFamily={FONTS.latin}
            fontSize={24}
            fontWeight={700}
            color={COLORS.ink}
          >
            ping:
          </Text>

          {/* Line 1: Packet internet + animated yellow highlighter nib */}
          {hlP > 0 && (
            <Group>
              <Rect
                x={18}
                y={186 + hlTopOffset}
                width={Math.max(4, hl1W * Math.min(1, hlP / 0.65))}
                height={hlH}
                fill={COLORS.highlighter}
              />
              {hlP < 0.65 && (
                <Rect
                  x={18 + hl1W * (hlP / 0.65) - 3}
                  y={186 + hlTopOffset - 4}
                  width={8}
                  height={hlH + 8}
                  fill="#CA8A04"
                />
              )}
            </Group>
          )}
          <Text
            x={24}
            y={186}
            anchorY="baseline"
            style={rfcQuoteStyle}
            color={COLORS.ink}
          >
            Packet internet
          </Text>

          {/* Line 2: groper. */}
          {hlP > 0.45 && (
            <Rect
              x={18}
              y={228 + hlTopOffset}
              width={Math.max(4, hl2W * Math.min(1, (hlP - 0.45) / 0.55))}
              height={hlH}
              fill={COLORS.highlighter}
            />
          )}
          <Text
            x={24}
            y={228}
            anchorY="baseline"
            style={rfcQuoteStyle}
            color={COLORS.ink}
          >
            groper.
          </Text>

          <Text
            x={24}
            y={258}
            maxWidth={cardW - 48}
            fontFamily={FONTS.docSerif}
            fontSize={20}
            fontWeight={400}
            color={COLORS.inkMuted}
            style={{ lineHeight: 29 }}
          >
            A program used to test reachability of destinations by sending them an ICMP echo request...
          </Text>

          <Rect x={24} y={398} width={cardW - 48} height={56} fill="#18221B" />
          <Text
            x={cardW / 2}
            y={426}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONTS.sans}
            fontSize={23}
            fontWeight={800}
            color={COLORS.highlighter}
          >
            用語集に略語として記載あり
          </Text>
        </Group>

        {/* RIGHT CARD: Mike Muuss's Personal Account (Letter / Stationery style with Cursive font) */}
        <Group
          x={rightX}
          y={rightY}
          rotation={interpolate(convP, [0, 1], [1.2, 2.2]) + driftRotR}
          opacity={enterR}
        >
          <Rect x={8} y={10} width={cardW} height={cardH} fill="#00000080" />
          <Rect width={cardW} height={cardH} fill="#F7F0DF" stroke="#B7A88C" strokeWidth={2} />
          <Rect width={cardW} height={48} fill="#143322" />
          <Text
            x={20}
            y={24}
            anchorY={0.5}
            fontFamily={FONTS.docSerif}
            fontSize={20}
            fontWeight={700}
            color={COLORS.phosphorBright}
          >
            Mike Muuss — Personal Note
          </Text>

          {/* Faint stationery ruling lines */}
          {[156, 198, 240, 294, 344].map((ry) => (
            <Line
              key={`rule_${ry}`}
              x1={24}
              y1={ry}
              x2={cardW - 24}
              y2={ry}
              stroke="#DDD2BC"
              strokeWidth={1}
            />
          ))}

          <Text
            x={24}
            y={70}
            fontFamily={FONTS.docItalic}
            fontSize={20}
            fontWeight={400}
            color={COLORS.inkMuted}
          >
            The Story of the PING Program
          </Text>
          <Line x1={24} y1={104} x2={cardW - 24} y2={104} stroke="#C2B59B" strokeWidth={1.5} />

          {/* Personal account body in Cursive (Dancing Script) */}
          <Text
            x={24}
            y={122}
            maxWidth={cardW - 48}
            fontFamily={FONTS.cursive}
            fontSize={29}
            fontWeight={600}
            color={COLORS.inkMuted}
            style={{ lineHeight: 40 }}
          >
            I've heard second-hand that Dave Mills offered this expansion...
          </Text>

          {/* Exact baseline-aligned cursive quote + measured red ink underline */}
          <Text
            x={24}
            y={284}
            anchorY="baseline"
            style={muussQuoteStyle}
            color={COLORS.ink}
          >
            “perhaps we're
          </Text>
          {ulP > 0 && (
            <Group>
              <Line
                x1={24}
                y1={296}
                x2={24 + Math.ceil(muussLine1M.width) * Math.min(1, ulP / 0.55)}
                y2={296}
                stroke={COLORS.stampRed}
                strokeWidth={6}
              />
              {ulP < 0.55 && (
                <Rect
                  x={24 + Math.ceil(muussLine1M.width) * (ulP / 0.55) - 3}
                  y={289}
                  width={8}
                  height={14}
                  fill="#7F1D1D"
                />
              )}
            </Group>
          )}

          <Text
            x={24}
            y={334}
            anchorY="baseline"
            style={muussQuoteStyle}
            color={COLORS.ink}
          >
            both right.”
          </Text>
          {ulP > 0.45 && (
            <Line
              x1={24}
              y1={346}
              x2={24 + Math.ceil(muussLine2M.width) * Math.min(1, (ulP - 0.45) / 0.55)}
              y2={346}
              stroke={COLORS.stampRed}
              strokeWidth={6}
            />
          )}

          <Text
            x={cardW - 26}
            y={374}
            anchorX={1}
            anchorY="baseline"
            fontFamily={FONTS.cursive}
            fontSize={24}
            fontWeight={700}
            color={COLORS.inkMuted}
          >
            — Mike Muuss
          </Text>

          <Rect x={24} y={398} width={cardW - 48} height={56} fill={COLORS.stampRed} />
          <Text
            x={cardW / 2}
            y={426}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONTS.sans}
            fontSize={24}
            fontWeight={800}
            color="#FFFFFF"
          >
            「二人とも正しいのかも」
          </Text>
        </Group>

        {/* Sticky Note: 人づての話（本人談） — enters via crisp scale/slide (full opacity so contrast stays >= 4.5:1) */}
        {stickyP > 0.05 && (
          <StickyNote
            x={SAFE.left + 20}
            y={SAFE.top + 960 + interpolate(stickyP, [0, 1], [28, 0])}
            width={408}
            title="NOTE // ATTRIBUTION"
            body="人づての話（本人談）"
            rotation={-1.8}
            opacity={1}
            scale={interpolate(stickyP, [0, 1], [0.85, 1])}
          />
        )}
      </Camera>
    </Group>
  );
}
