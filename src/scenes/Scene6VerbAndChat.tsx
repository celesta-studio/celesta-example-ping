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
  useTextMetrics,
} from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import { CrtBackdrop, StickyNote } from '../components/TerminalPrimitives';
import type { CueFrames } from '../sfx';
import { COLORS, FONTS, FPS, SAFE } from '../theme';

export function Scene6VerbAndChat({ cues }: { cues: CueFrames }) {
  const frame = useCurrentFrame();
  const s6Start = cues.s6.from;
  const dur = cues.s6.durationInFrames;

  const verbLocal = cues.s6VerbZoomFrame - s6Start;
  const exLocal = cues.s6ExamplePopFrame - s6Start;
  const chatLocal = cues.s6ChatPopFrame - s6Start;
  const jargonLocal = cues.s6JargonUnderlineFrame - s6Start;

  const scrollP = interpolate(frame, [0, verbLocal + 20], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const docScrollY = interpolate(scrollP, [0, 1], [0, -72]);

  const exP = interpolate(frame, [exLocal, exLocal + 16], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const chatP = interpolate(frame, [chatLocal, chatLocal + 20], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Live chat choreography: typing indicator (...) -> message 1 spring pop -> reply bubble pop!
  const msg1Pop = interpolate(frame, [chatLocal + 14, chatLocal + 26], [0, 1], {
    easing: Easings.easeOutBack,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const replyPop = interpolate(frame, [chatLocal + 42, chatLocal + 54], [0, 1], {
    easing: Easings.easeOutBack,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jargonUlP = interpolate(frame, [jargonLocal, jargonLocal + 16], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const part1Opacity = interpolate(chatP, [0, 0.72], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Exact glyph metrics for Editorial Serif highlighter & underline alignment
  const verbStyle = { fontFamily: FONTS.docSerif, fontSize: 32, fontWeight: 700 } as const;
  const verbM = useTextMetrics('The term is used as a verb:', verbStyle);

  const jargonStyle = { fontFamily: FONTS.docSerif, fontSize: 30, fontWeight: 700 } as const;
  const jargonLeadM = useTextMetrics('3. ', jargonStyle);
  const jargonTargetM = useTextMetrics('to get the attention of', jargonStyle);

  // Camera: push into RFC verb highlight -> zoom onto example box -> pan into chat UI -> push onto Jargon File underline!
  const cam = keyframes(
    frame,
    [
      { frame: 0, value: { x: SAFE.cx, y: SAFE.top + 460, zoom: 1.04, rotation: 0 } },
      {
        frame: Math.max(18, verbLocal + 16),
        value: { x: SAFE.cx - 12, y: SAFE.top + 380, zoom: 1.18, rotation: -0.5 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.max(verbLocal + 22, exLocal + 16),
        value: { x: SAFE.cx + 10, y: SAFE.top + 520, zoom: 1.2, rotation: 0.4 },
        easing: Easings.easeInOutCubic,
      },
      {
        frame: Math.max(exLocal + 22, chatLocal + 22),
        value: { x: SAFE.cx, y: SAFE.top + 380, zoom: 1.16, rotation: -0.4 },
        easing: Easings.easeOutExpo,
      },
      {
        frame: Math.max(chatLocal + 28, jargonLocal + 14),
        value: { x: SAFE.cx, y: SAFE.top + 690, zoom: 1.2, rotation: 0.5 },
        easing: Easings.easeInOutCubic,
      },
      {
        frame: dur,
        value: { x: SAFE.cx, y: SAFE.top + 660, zoom: 1.12, rotation: 0 },
        easing: Easings.easeInOutSine,
      },
    ],
    { fps: FPS },
  );

  return (
    <Group>
      <CrtBackdrop scanlineOpacity={0.18} />

      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        {/* PART 1: RFC 1208 Page (scrolled down to verb entry, cleanly exits as chat enters) */}
        {part1Opacity > 0.01 && (
          <Group
            x={SAFE.left}
            y={SAFE.top + 96 + interpolate(chatP, [0, 1], [0, -280])}
            opacity={part1Opacity}
          >
            <Rect width={SAFE.width} height={636} fill="#F3EFE2" stroke="#9EA698" strokeWidth={2} />
            <Rect width={SAFE.width} height={50} fill="#18221B" />
            <Text
              x={22}
              y={25}
              anchorY={0.5}
              fontFamily={FONTS.docSerif}
              fontSize={21}
              fontWeight={700}
              color={COLORS.phosphor}
            >
              RFC 1208 (March 1991) — p.13 (continued)
            </Text>

            <Group y={50} clip={{ width: SAFE.width, height: 586 }}>
              <Group y={24 + docScrollY}>
                <Text
                  x={28}
                  y={0}
                  maxWidth={SAFE.width - 56}
                  fontFamily={FONTS.docSerif}
                  fontSize={24}
                  fontWeight={400}
                  color={COLORS.inkMuted}
                  style={{ lineHeight: 38 }}
                >
                  <Span fontFamily={FONTS.latin} fontWeight={700} color={COLORS.ink}>
                    ping:
                  </Span>
                  {
                    ' Packet internet groper. A program used to test reachability of destinations by sending them an ICMP echo request and waiting for a reply.'
                  }
                </Text>

                {/* Exact baseline-aligned highlighter behind "The term is used as a verb:" */}
                <Rect
                  x={22}
                  y={238 - Math.ceil(verbM.ascent) - 4}
                  width={Math.max(8, (Math.ceil(verbM.width) + 14) * scrollP)}
                  height={Math.ceil(verbM.ascent + verbM.descent) + 8}
                  fill={COLORS.highlighter}
                />
                <Text
                  x={28}
                  y={238}
                  anchorY="baseline"
                  style={verbStyle}
                  color={COLORS.ink}
                >
                  The term is used as a verb:
                </Text>

                {/* Example sentence box */}
                <Group y={282} opacity={exP} scale={interpolate(exP, [0, 1], [0.95, 1])}>
                  <Rect
                    x={24}
                    y={0}
                    width={SAFE.width - 48}
                    height={196}
                    fill="#18221B"
                    stroke={COLORS.phosphor}
                    strokeWidth={3}
                  />
                  <Text
                    x={46}
                    y={24}
                    maxWidth={SAFE.width - 92}
                    fontFamily={FONTS.docSerif}
                    fontSize={34}
                    fontWeight={700}
                    color={COLORS.phosphorBright}
                    style={{ lineHeight: 46 }}
                  >
                    “<Span fontFamily={FONTS.latin} color={COLORS.terminalAmber}>Ping</Span> host X to see{'\n'}if it is up!”
                  </Text>
                  <Line
                    x1={46}
                    y1={126}
                    x2={SAFE.width - 46}
                    y2={126}
                    stroke={COLORS.crtBorder}
                    strokeWidth={1.5}
                  />
                  <Text
                    x={46}
                    y={142}
                    fontFamily={FONTS.sans}
                    fontSize={26}
                    fontWeight={800}
                    color={COLORS.terminalAmber}
                  >
                    訳：ホストXが動いてるか ping して
                  </Text>
                </Group>
              </Group>
            </Group>
          </Group>
        )}

        {/* PART 2: Fictional Chat UI + The Jargon File */}
        {chatP > 0 && (
          <Group
            x={SAFE.left}
            y={SAFE.top + 104 + interpolate(chatP, [0, 1], [480, 0])}
            opacity={chatP}
          >
            {/* Fictional Team Chat Window */}
            <Rect
              x={0}
              y={0}
              width={SAFE.width}
              height={314}
              fill="#0D1912F5"
              stroke={COLORS.crtBorder}
              strokeWidth={3}
            />
            <Rect x={0} y={0} width={SAFE.width} height={46} fill="#142C1D" />
            <Text
              x={22}
              y={23}
              anchorY={0.5}
              fontFamily={FONTS.latin}
              fontSize={19}
              fontWeight={700}
              color={COLORS.phosphor}
            >
              #ops-chat // MESSAGE (ILLUSTRATIVE UI)
            </Text>

            <Group x={30} y={66}>
              <Rect x={0} y={0} width={54} height={54} fill={COLORS.phosphor} />
              <Text
                x={27}
                y={27}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.latin}
                fontSize={24}
                fontWeight={700}
                color="#07120B"
              >
                A
              </Text>

              {/* Animated typing indicator before message lands */}
              {msg1Pop <= 0.05 ? (
                <Group x={74} y={12}>
                  <Rect width={132} height={48} fill="#173021" stroke={COLORS.crtBorder} strokeWidth={2} />
                  {[0, 1, 2].map((d) => (
                    <Rect
                      key={`dot_${d}`}
                      x={28 + d * 32}
                      y={20 + Math.sin(frame * 0.45 + d * 1.1) * 6}
                      width={12}
                      height={12}
                      fill={COLORS.phosphor}
                    />
                  ))}
                </Group>
              ) : (
                <Group
                  x={74}
                  y={0}
                  scale={interpolate(msg1Pop, [0, 1], [0.85, 1])}
                >
                  <Rect
                    x={0}
                    y={0}
                    width={540}
                    height={104}
                    fill="#173021"
                    stroke={COLORS.phosphor}
                    strokeWidth={2}
                  />
                  <Text
                    x={22}
                    y={16}
                    fontFamily={FONTS.latin}
                    fontSize={18}
                    fontWeight={700}
                    color={COLORS.phosphorMuted}
                  >
                    dev-member  14:02
                  </Text>
                  <Text
                    x={22}
                    y={48}
                    fontFamily={FONTS.sans}
                    fontSize={36}
                    fontWeight={800}
                    color="#F4FFF8"
                  >
                    あとで <Span color={COLORS.terminalAmber}>ping</Span> するね
                  </Text>
                </Group>
              )}

              {/* Quick colleague reply popping in on the right */}
              {replyPop > 0.05 && (
                <Group
                  x={430}
                  y={114}
                  scale={interpolate(replyPop, [0, 1], [0.85, 1])}
                >
                  <Rect
                    width={420}
                    height={74}
                    fill="#10241A"
                    stroke={COLORS.terminalAmber}
                    strokeWidth={2}
                  />
                  <Text
                    x={20}
                    y={12}
                    fontFamily={FONTS.latin}
                    fontSize={16}
                    fontWeight={700}
                    color={COLORS.terminalAmber}
                  >
                    ops-lead  14:02
                  </Text>
                  <Text
                    x={20}
                    y={36}
                    fontFamily={FONTS.sans}
                    fontSize={25}
                    fontWeight={800}
                    color="#F4FFF8"
                  >
                    了解！待ってるね
                  </Text>
                </Group>
              )}
            </Group>

            <Text
              x={30}
              y={272}
              fontFamily={FONTS.sans}
              fontSize={22}
              fontWeight={700}
              color={COLORS.phosphorMuted}
            >
              「ちょっと声をかける・通知する」ニュアンスへ
            </Text>

            {/* The Jargon File Typeset Entry (Editorial Serif dictionary layout) */}
            <Group y={348}>
              <Rect width={SAFE.width} height={416} fill="#F3EFE2" stroke="#9EA698" strokeWidth={2} />
              <Rect width={SAFE.width} height={50} fill="#18221B" />
              <Text
                x={22}
                y={25}
                anchorY={0.5}
                fontFamily={FONTS.docSerif}
                fontSize={21}
                fontWeight={700}
                color={COLORS.terminalAmber}
              >
                THE JARGON FILE — “ping” (Entry)
              </Text>

              <Text
                x={30}
                y={78}
                fontFamily={FONTS.latin}
                fontSize={25}
                fontWeight={700}
                color={COLORS.ink}
              >
                ping{' '}
                <Span fontFamily={FONTS.docItalic} fontWeight={400} color={COLORS.inkMuted}>
                  /v./
                </Span>
              </Text>

              {/* Exact baseline-aligned Editorial Serif lines + measured red underline */}
              <Text x={30} y={146} anchorY="baseline" style={jargonStyle} color={COLORS.ink}>
                3. To send a brief message
              </Text>
              <Text
                x={30 + Math.ceil(jargonLeadM.width)}
                y={192}
                anchorY="baseline"
                style={jargonStyle}
                color={COLORS.ink}
              >
                to get the attention of
              </Text>
              {jargonUlP > 0 && (
                <Line
                  x1={30 + Math.ceil(jargonLeadM.width)}
                  y1={202}
                  x2={30 + Math.ceil(jargonLeadM.width) + Math.ceil(jargonTargetM.width) * jargonUlP}
                  y2={202}
                  stroke={COLORS.stampRed}
                  strokeWidth={7}
                />
              )}
              <Text
                x={30 + Math.ceil(jargonLeadM.width)}
                y={238}
                anchorY="baseline"
                style={jargonStyle}
                color={COLORS.ink}
              >
                someone.
              </Text>

              <Rect x={30} y={294} width={SAFE.width - 60} height={68} fill="#18221B" />
              <Text
                x={SAFE.width / 2}
                y={328}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONTS.sans}
                fontSize={29}
                fontWeight={800}
                color="#FFFFFF"
              >
                「相手の注意を引く」という意味も掲載
              </Text>
            </Group>

            {/* Sticky note: 意味が広がった例（用語集より） */}
            <StickyNote
              x={SAFE.width - 472}
              y={742}
              width={462}
              height={118}
              title="GLOSSARY"
              body="意味が広がった例（用語集より）"
              rotation={-1.5}
            />
          </Group>
        )}
      </Camera>
    </Group>
  );
}
