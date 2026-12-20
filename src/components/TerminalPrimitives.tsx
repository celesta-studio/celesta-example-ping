import { Group, Image, Rect, Static, Text, useTextMetrics } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import { COLORS, FONTS, HEIGHT, WIDTH } from '../theme';

/**
 * Zero-jitter terminal prompt/input line with an independent blinking block cursor.
 * Never appends '█' into <Text>, so glyph height / baseline never shifts when blinking!
 */
export function TerminalCursorLine({
  x,
  y,
  text,
  fontSize = 30,
  color = COLORS.phosphorBright,
  cursorColor = COLORS.phosphor,
  cursorVisible = true,
  fontFamily = FONTS.latin,
  fontWeight = 700,
}: {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  color?: string;
  cursorColor?: string;
  cursorVisible?: boolean;
  fontFamily?: string | readonly string[];
  fontWeight?: number;
}) {
  const style = { fontFamily, fontSize, fontWeight } as const;
  const metrics = useTextMetrics(text.length > 0 ? text : ' ', style);
  const textWidth = text.length > 0 ? metrics.width : 0;
  const cursorW = Math.round(fontSize * 0.56);
  const cursorH = Math.round(fontSize * 1.02);

  return (
    <Group x={x} y={y}>
      {text.length > 0 && (
        <Text x={0} y={0} anchorY="baseline" style={style} color={color}>
          {text}
        </Text>
      )}
      {cursorVisible && (
        <Rect
          x={textWidth + 4}
          y={-Math.round(fontSize * 0.84)}
          width={cursorW}
          height={cursorH}
          fill={cursorColor}
        />
      )}
    </Group>
  );
}

/**
 * Full-bleed 1983 computer lab desk overhead photograph backdrop (darkened gently so
 * document cards, sticky notes, and subtitles stay effortlessly legible).
 */
export function DeskBackdrop({ dimOpacity = 0.28 }: { dimOpacity?: number }) {
  return (
    <Static deps={[dimOpacity]}>
      <Group>
        <Image
          src="./assets/desk-1983.jpg"
          x={0}
          y={0}
          width={WIDTH}
          height={HEIGHT}
          fit="cover"
          vignette={{ amount: 0.35, radius: 0.62, softness: 0.55 }}
        />
        <Rect width={WIDTH} height={HEIGHT} fill="#060D08" opacity={dimOpacity} />
      </Group>
    </Static>
  );
}

/**
 * Full-bleed 1983 engineering drafting table with yellow coax cable coil & compass at edges.
 */
export function DraftingBackdrop({ dimOpacity = 0.28 }: { dimOpacity?: number }) {
  return (
    <Static deps={[dimOpacity]}>
      <Group>
        <Image
          src="./assets/drafting-1983.jpg"
          x={0}
          y={0}
          width={WIDTH}
          height={HEIGHT}
          fit="cover"
          vignette={{ amount: 0.32, radius: 0.62, softness: 0.55 }}
        />
        <Rect width={WIDTH} height={HEIGHT} fill="#050C0A" opacity={dimOpacity} />
      </Group>
    </Static>
  );
}

/**
 * Full-bleed 1983 green phosphor CRT backdrop with subtle scanlines, phosphor grid, and vignette.
 */
export function CrtBackdrop({ scanlineOpacity = 0.22 }: { scanlineOpacity?: number }) {
  return (
    <Static deps={[scanlineOpacity]}>
      <Group>
        <Rect
          width={WIDTH}
          height={HEIGHT}
          fill={{
            type: 'radial',
            center: { x: WIDTH * 0.46, y: HEIGHT * 0.44 },
            radius: 1200,
            stops: [
              { offset: 0, color: '#0C1C12' },
              { offset: 0.65, color: '#07110A' },
              { offset: 1, color: '#030805' },
            ],
          }}
        />
        {/* Subtle phosphor horizontal scanlines */}
        <Rect
          width={WIDTH}
          height={HEIGHT}
          fill="#00000000"
          scanlines={{ amount: scanlineOpacity, spacing: 6, thickness: 0.45 }}
          vignette={{ amount: 0.42, radius: 0.58, softness: 0.55 }}
        />
      </Group>
    </Static>
  );
}

/**
 * Fanfold greenbar continuous computer paper (ミシン目付き連続用紙) with tractor sprocket holes.
 * Scrolls vertically by `scrollY` pixels.
 */
export function FanfoldPaper({
  scrollY = 0,
  kernelBandTop,
  kernelBandHeight = 0,
}: {
  scrollY?: number;
  kernelBandTop?: number;
  kernelBandHeight?: number;
}) {
  const bandHeight = 72;
  const holeSpacing = 60;
  const perfSpacing = 720;

  // Compute visible bands seamlessly looping with scrollY
  const startBand = Math.floor(scrollY / bandHeight) - 1;
  const bandCount = Math.ceil(HEIGHT / bandHeight) + 3;

  const startHole = Math.floor(scrollY / holeSpacing) - 1;
  const holeCount = Math.ceil(HEIGHT / holeSpacing) + 3;

  const startPerf = Math.floor(scrollY / perfSpacing) - 1;
  const perfCount = Math.ceil(HEIGHT / perfSpacing) + 3;

  const marginW = 54;

  return (
    <Group>
      {/* Base ivory paper */}
      <Rect width={WIDTH} height={HEIGHT} fill={COLORS.paperBg} />

      {/* Alternating greenbar bands */}
      {Array.from({ length: bandCount }, (_, idx) => {
        const bandIndex = startBand + idx;
        if (bandIndex % 2 !== 0) return null;
        const y = bandIndex * bandHeight - scrollY;
        return (
          <Rect
            key={`gb_${bandIndex}`}
            x={marginW}
            y={y}
            width={WIDTH - marginW * 2}
            height={bandHeight}
            fill={COLORS.paperGreenbar}
          />
        );
      })}

      {/* Optional kernel-space tint band (for S3 OS kernel explanation) */}
      {kernelBandTop !== undefined && kernelBandHeight > 0 && (
        <Rect
          x={marginW}
          y={kernelBandTop}
          width={WIDTH - marginW * 2}
          height={kernelBandHeight}
          fill={COLORS.kernelTint}
          stroke={COLORS.kernelBlue}
          strokeWidth={3}
        />
      )}

      {/* Left & right tractor-feed margins */}
      <Rect x={0} y={0} width={marginW} height={HEIGHT} fill={COLORS.paperMargin} />
      <Rect x={WIDTH - marginW} y={0} width={marginW} height={HEIGHT} fill={COLORS.paperMargin} />

      {/* Vertical tear-off perforation rules */}
      <Line
        x1={marginW}
        y1={0}
        x2={marginW}
        y2={HEIGHT}
        stroke={COLORS.paperRule}
        strokeWidth={2}
        dash={[8, 6]}
        dashOffset={scrollY % 14}
      />
      <Line
        x1={WIDTH - marginW}
        y1={0}
        x2={WIDTH - marginW}
        y2={HEIGHT}
        stroke={COLORS.paperRule}
        strokeWidth={2}
        dash={[8, 6]}
        dashOffset={scrollY % 14}
      />

      {/* Horizontal page fold perforations */}
      {Array.from({ length: perfCount }, (_, idx) => {
        const pIndex = startPerf + idx;
        const y = pIndex * perfSpacing - scrollY;
        return (
          <Line
            key={`pf_${pIndex}`}
            x1={0}
            y1={y}
            x2={WIDTH}
            y2={y}
            stroke="#C9D0C0"
            strokeWidth={1.5}
            dash={[14, 10]}
          />
        );
      })}

      {/* Tractor sprocket holes along left & right edges */}
      {Array.from({ length: holeCount }, (_, idx) => {
        const hIndex = startHole + idx;
        const y = hIndex * holeSpacing - scrollY + 20;
        return (
          <Group key={`hl_${hIndex}`}>
            <Circle
              x={27}
              y={y}
              anchorX={0.5}
              anchorY={0.5}
              radius={10}
              fill={COLORS.paperHole}
              stroke="#8B8675"
              strokeWidth={1.5}
            />
            <Circle
              x={WIDTH - 27}
              y={y}
              anchorX={0.5}
              anchorY={0.5}
              radius={10}
              fill={COLORS.paperHole}
              stroke="#8B8675"
              strokeWidth={1.5}
            />
          </Group>
        );
      })}
    </Group>
  );
}

/**
 * Period-authentic rubber date stamp (日付印).
 */
export function RubberStamp({
  x,
  y,
  label,
  sublabel,
  rotation = -4,
  scale = 1,
  opacity = 1,
  color = COLORS.stampRed,
}: {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  rotation?: number;
  scale?: number;
  opacity?: number;
  color?: string;
}) {
  return (
    <Group x={x} y={y} rotation={rotation} scale={scale} opacity={opacity}>
      <Rect
        x={0}
        y={0}
        width={256}
        height={sublabel ? 92 : 66}
        fill="#F4EFE2D0"
        stroke={color}
        strokeWidth={4}
      />
      <Rect
        x={6}
        y={6}
        width={244}
        height={sublabel ? 80 : 54}
        stroke={color}
        strokeWidth={1.5}
      />
      <Text
        x={128}
        y={sublabel ? 36 : 33}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONTS.latin}
        fontSize={36}
        fontWeight={700}
        color={color}
        style={{ letterSpacing: 2 }}
      >
        {label}
      </Text>
      {sublabel && (
        <Text
          x={128}
          y={69}
          anchorX={0.5}
          anchorY={0.5}
          fontFamily={FONTS.sans}
          fontSize={18}
          fontWeight={700}
          color={color}
        >
          {sublabel}
        </Text>
      )}
    </Group>
  );
}

/**
 * Period-authentic taped paper sticky note (付箋), sharp corners, crisp dark ink.
 */
export function StickyNote({
  x,
  y,
  width = 360,
  height,
  title,
  body,
  rotation = -1.5,
  opacity = 1,
  scale = 1,
}: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  title?: string;
  body: string;
  rotation?: number;
  opacity?: number;
  scale?: number;
}) {
  const boxHeight = height ?? (title ? 108 : 78);
  return (
    <Group x={x} y={y} rotation={rotation} opacity={opacity} scale={scale}>
      {/* Hard offset paper shadow */}
      <Rect x={6} y={7} width={width} height={boxHeight} fill="#00000044" />
      <Rect
        x={0}
        y={0}
        width={width}
        height={boxHeight}
        fill={COLORS.stickyBg}
        stroke={COLORS.stickyBorder}
        strokeWidth={2}
      />
      {/* Top kraft tape strip */}
      <Rect x={width * 0.5 - 42} y={-10} width={84} height={20} fill="#E5DCBECC" />
      {title && (
        <Text
          x={20}
          y={16}
          fontFamily={FONTS.latin}
          fontSize={19}
          fontWeight={700}
          color={COLORS.stampRed}
        >
          {title}
        </Text>
      )}
      <Text
        x={20}
        y={title ? 46 : 22}
        maxWidth={width - 40}
        fontFamily={FONTS.sans}
        fontSize={24}
        fontWeight={700}
        color={COLORS.ink}
        style={{ lineBreak: 'phrase', lineHeight: 34 }}
      >
        {body}
      </Text>
    </Group>
  );
}
