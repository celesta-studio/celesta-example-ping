import { Easings, Group, Image, Rect, Text, progress, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import { FONTS, HEIGHT, WIDTH } from '../theme';

export const shadow = { color: '#130D09A6', blur: 15, offsetX: 4, offsetY: 11 };
export const ink = '#292321';
export const red = '#A52F1C';
export const teal = '#0C5657';
export const mint = '#92FFC5';
export const gold = '#FFCF62';
export const glow = { color: '#44FCA97B', blur: 21 };
export const out = (age: number, frames = 14) => progress(age, 0, frames, Easings.easeOutCubic);
export const sweep = (age: number, frames = 22) => progress(age, 0, frames, Easings.easeInOutExpo);

export function Title({
  children,
  x = 0,
  y = 0,
  size,
  color = '#FFFBEA',
  font = FONTS.sans,
  outline = false,
  weight = 900,
}: {
  children: string;
  x?: number;
  y?: number;
  size: number;
  color?: string;
  font?: string | readonly string[];
  weight?: number;
  outline?: boolean;
}) {
  return (
    <Text
      x={x}
      y={y}
      anchorX={0.5}
      anchorY={0.5}
      fontFamily={font}
      fontSize={size}
      fontWeight={typeof font === 'string' ? Math.min(700, weight) : weight}
      color={color}
      style={{
        align: 'center',
        lineHeight: size * 1.23,
        stroke: outline ? { paint: { type: 'solid', color: '#091927' }, width: 6 } : undefined,
      }}
    >
      {children}
    </Text>
  );
}

export function Paper({ w, h, yellow = false }: { w: number; h: number; yellow?: boolean }) {
  return (
    <Rect
      width={w}
      height={h}
      anchorX={0.5}
      anchorY={0.5}
      fill={{
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: w, y: h },
        stops: [
          { offset: 0, color: yellow ? '#F8C962' : '#EBD7B1' },
          { offset: 0.35, color: yellow ? '#FFE799' : '#FFFAE6' },
          { offset: 1, color: yellow ? '#FFDF7D' : '#F2E5C9' },
        ],
      }}
      noise={{ amount: 0.065 }}
    />
  );
}

type Plate = 'ocean' | 'lab' | 'terminal' | 'wire' | 'speaker' | 'desk-1983' | 'drafting-1983';
export function Backdrop({
  plate,
  zoom = 1,
  x = 0,
  y = 0,
  dim = 0,
}: {
  plate: Plate;
  zoom?: number;
  x?: number;
  y?: number;
  dim?: number;
}) {
  return (
    <>
      <Image
        x={540 + x}
        y={960 + y}
        width={WIDTH}
        height={HEIGHT}
        anchorX={0.5}
        anchorY={0.5}
        fit="cover"
        src={'./assets/' + plate + '.jpg'}
        scale={zoom}
      />
      {dim > 0 && <Rect width={WIDTH} height={HEIGHT} fill="#001020" opacity={dim} />}
    </>
  );
}

export function Dust({ sea = false }: { sea?: boolean }) {
  const f = useCurrentFrame();
  return (
    <Group>
      {Array.from({ length: 48 }, (_, i) => (
        <Circle
          key={i}
          x={((i * 149 + 38 * Math.sin(f * 0.014 + i) + 1120) % 1120) - 20}
          y={1990 - ((i * 353 + f * (0.55 + (i % 5) * 0.29)) % 2050)}
          radius={1.25 + (i % 4)}
          fill={sea ? '#C0F5FF' : '#FFE4A7'}
          opacity={0.21 + 0.17 * Math.sin(i + f * 0.06)}
        />
      ))}
    </Group>
  );
}

export function Ripples({
  age,
  x,
  y,
  radius = 560,
  color = mint,
  duration = 38,
}: {
  age: number;
  x: number;
  y: number;
  radius?: number;
  color?: string;
  duration?: number;
}) {
  return (
    <Group x={x} y={y}>
      {[0, 5, 10].map((d) => {
        const p = progress(age, d, duration);
        return p > 0 && p < 1 ? (
          <Circle
            key={d}
            radius={p * radius}
            anchorX={0.5}
            anchorY={0.5}
            stroke={color}
            strokeWidth={9 - 6 * p}
            opacity={1 - p * p}
          />
        ) : null;
      })}
    </Group>
  );
}

export function Stamp({
  age,
  text,
  y = 1010,
  width = 640,
  angle = -6,
}: {
  age: number;
  text: string;
  y?: number;
  width?: number;
  angle?: number;
}) {
  if (age < 0) return null;
  const p = out(age, 6);
  return (
    <Group x={526} y={y} rotation={angle} scale={1.42 - 0.42 * p} opacity={0.6 + 0.4 * p} shadow={shadow}>
      <Paper w={width} h={145} />
      {[6, 16].map((inset) => (
        <Rect
          key={inset}
          x={-width / 2 + inset}
          y={-72 + inset}
          width={width - 2 * inset}
          height={145 - 2 * inset}
          stroke={red}
          strokeWidth={inset === 6 ? 7 : 2}
        />
      ))}
      <Title size={Math.min(80, (width - 60) / text.length)} color={red}>
        {text}
      </Title>
    </Group>
  );
}

// The same sheet slides under the lens in the RFC and glossary sequences.
export function Page({ masthead, folio }: { masthead: string; folio: string }) {
  return (
    <>
      <Paper w={984} h={1470} />
      <Line x1={-430} x2={430} y1={-544} y2={-544} stroke={ink} strokeWidth={5} />
      <Title y={-600} size={46} font={FONTS.docSerif} color={ink}>
        {masthead}
      </Title>
      <Title y={-481} size={34} font={FONTS.latin} color={red}>
        {folio}
      </Title>
      <Line x1={-430} x2={430} y1={-421} y2={-421} stroke={ink} strokeWidth={2} />
      <Rect x={-420} y={-780} width={92} height={167} rotation={-12} fill="#DFCE96A9" />
    </>
  );
}
