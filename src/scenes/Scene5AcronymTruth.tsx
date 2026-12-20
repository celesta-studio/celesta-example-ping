import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import {
  Backdrop,
  Dust,
  Page,
  Paper,
  Title,
  ink,
  out,
  red,
  shadow,
  sweep,
  teal,
} from '../components/Studio';
import { FONTS } from '../theme';
import type { CueFrames } from '../sfx';

export function Glossary({
  highlight,
  example = 0,
  verb = false,
}: {
  highlight: number;
  verb?: boolean;
  example?: number;
}) {
  return (
    <>
      <Page masthead="A Glossary of Networking Terms" folio="RFC 1208    /    March 1991    /    13" />
      <Title y={-295} size={156} font={FONTS.docSerif} color={ink}>
        ping
      </Title>
      <Rect x={-392} y={-148} width={784 * out(highlight, 23)} height={84} fill="#FFDA56" />
      <Title y={-107} size={61} color={ink} font={FONTS.docSerif}>
        Packet internet groper.
      </Title>
      <Line x1={-356} x2={356} y1={-10} y2={-10} stroke={teal} strokeWidth={3} />
      {verb && (
        <>
          <Title y={127} size={55} color={ink} font={FONTS.docSerif}>
            {'The term is used\nas a verb:'}
          </Title>
          <Group opacity={example}>
            <Title y={375} size={59} color={teal} font={FONTS.docSerif}>
              {'“Ping host X to see\nif it is up!”'}
            </Title>
          </Group>
        </>
      )}
    </>
  );
}

// The lens shows the same page, enlarged about the moving point of interest.
function Lens({ age }: { age: number }) {
  const move = sweep(age - 37, 48);
  const x = 56 - 342 * move + 1050 * (1 - out(age, 19)) - 1140 * sweep(age - 112, 26);
  const y = -478 + 8 * Math.sin(age / 22);
  return (
    <Group x={x} y={y} shadow={shadow}>
      <Group rotation={-51}>
        <Rect
          x={-27}
          y={178}
          width={54}
          height={366}
          fill="#713816"
          stroke="#D49C4C"
          strokeWidth={6}
          cornerRadius={21}
        />
        <Rect x={-35} y={178} width={70} height={79} fill="#BC893A" />
      </Group>
      <Group clip={{ x: -191, y: -191, width: 382, height: 382, cornerRadius: 191 }}>
        <Group scale={1.38}>
          <Group x={-x} y={-y}>
            <Glossary highlight={-1} />
          </Group>
        </Group>
      </Group>
      <Circle anchorX={0.5} anchorY={0.5} radius={205} stroke="#805325" strokeWidth={22} />
      <Circle anchorX={0.5} anchorY={0.5} radius={201} stroke="#FFD579" strokeWidth={8} />
      <Circle x={-96} y={-148} radius={41} fill="#FFFFFF67" />
    </Group>
  );
}

export function Scene5AcronymTruth({ cues }: { cues: CueFrames }) {
  const age = useCurrentFrame();
  const f = age + cues.s5.from;
  const book = f - cues.s5GlossaryFrame;
  const mark = f - cues.s5HighlightFrame;
  const essay = f - cues.s5EssayFrame;
  const underline = f - cues.s5UnderlineFrame;
  const end = f - cues.s5ConvergeFrame;
  const enter = out(book + 9, 30);
  const focus = sweep(mark + 51, 52);
  const change = sweep(essay + 10, 26);
  const pull = sweep(end + 11, 22);
  return (
    <>
      <Backdrop plate="desk-1983" zoom={1.24 - 0.15 * enter + 0.11 * change} dim={0.04} />
      {enter < 1 && (
        <Group
          opacity={1 - enter}
          x={528}
          y={830 - 180 * enter}
          rotation={-5 + age * 0.04}
          scale={0.92 + 0.16 * out(age, 115)}
          shadow={shadow}
        >
          <Paper w={830} h={623} yellow />
          {['Packet', 'INternet', 'Groper'].map((word, i) => (
            <Group key={word} y={i * 161 - 161} x={-260} opacity={out(age - 35 - i * 10)}>
              <Title size={132} font={FONTS.latin} x={i === 1 ? 39 : 0} color={red}>
                {word.slice(0, i === 1 ? 2 : 1)}
              </Title>
              <Title size={102} font={FONTS.latin} x={i === 1 ? 306 : 212} color={ink}>
                {word.slice(i === 1 ? 2 : 1)}
              </Title>
            </Group>
          ))}
        </Group>
      )}
      {enter > 0 && (
        <Group
          opacity={enter}
          x={544 - 144 * change}
          y={1202 + 161 * (1 - enter) - 0.42 * Math.max(0, book) - 219 * focus - 201 * change}
          rotation={-6 + 5 * focus - 6 * change}
          scale={0.91 + 0.13 * focus - 0.21 * change}
          shadow={shadow}
        >
          <Glossary highlight={mark} />
          {book >= 24 && book < 163 && <Lens age={book - 24} />}
        </Group>
      )}
      {mark >= 0 && essay < 0 && (
        <Group x={533 + 1240 * (1 - out(mark, 18))} y={1228 - 152 * focus} rotation={3} shadow={shadow}>
          <Paper w={752} h={154} yellow />
          <Title size={70} color={ink}>
            略語として掲載
          </Title>
        </Group>
      )}
      {change > 0 && (
        <Group
          opacity={change}
          x={540 + 276 * (1 - change)}
          y={991 - 141 * out(essay, 147) + 88 * pull}
          rotation={4 - 5 * out(essay, 160) + 6 * pull}
          scale={0.92 + 0.09 * out(essay, 168) - 0.2 * pull}
          shadow={shadow}
        >
          <Paper w={951} h={924} />
          <Title y={-356} size={49} color={teal} font={FONTS.docSerif}>
            The Story of the PING Program
          </Title>
          <Line x1={-427} x2={427} y1={-282} y2={-282} stroke={teal} strokeWidth={4} />
          <Title y={-196} size={62} color={ink} font={FONTS.docSerif}>
            Mike Muuss
          </Title>
          <Title size={53} y={-67} color={ink}>
            ミルズが考えたと
          </Title>
          <Group opacity={out(essay - 74, 10)}>
            <Title size={61} y={29} color={red}>
              人づてに聞いた
            </Title>
          </Group>
          <Group opacity={out(underline + 12, 18)}>
            <Title size={75} y={214} font={FONTS.docSerif} color={ink}>
              {"“perhaps we're"}
            </Title>
            <Title size={75} y={307} font={FONTS.docSerif} color={ink}>
              both right.”
            </Title>
            <Line
              x1={-227}
              x2={-227 + 474 * out(underline, 18)}
              y1={368}
              y2={357}
              stroke={red}
              strokeWidth={10}
            />
          </Group>
        </Group>
      )}
      <Dust />
    </>
  );
}
