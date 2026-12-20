import { Group, Rect, Text, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Path } from '@celesta.studio/shapes';
import {
  Backdrop,
  Dust,
  Paper,
  Ripples,
  Title,
  ink,
  mint,
  out,
  red,
  shadow,
  sweep,
  teal,
} from '../components/Studio';
import { FONTS } from '../theme';
import type { CueFrames } from '../sfx';
import { Glossary } from './Scene5AcronymTruth';

function Handset({ age }: { age: number }) {
  return (
    <Group
      x={537}
      y={920}
      rotation={-7 + 5 * out(age + 14, 113)}
      scale={0.88 + 0.11 * out(age, 90)}
      shadow={shadow}
    >
      <Rect
        x={-407}
        y={-786}
        width={814}
        height={1588}
        cornerRadius={108}
        fill="#584738"
        stroke="#AB967C"
        strokeWidth={6}
      />
      <Rect x={-399} y={-794} width={798} height={1579} cornerRadius={104} fill="#161412" />
      <Rect x={-366} y={-759} width={732} height={1503} cornerRadius={75} fill="#F3EFE6" />
      <Rect x={-121} y={-727} width={242} height={57} fill="#161412" cornerRadius={31} />
      <Title size={45} y={-565} color={ink}>
        メッセージ
      </Title>
      <Line x1={-363} y1={-491} x2={363} y2={-491} stroke="#BCA990" />
      <Title size={36} y={-382} color="#635D52">
        今日 14:02
      </Title>
      {age < 0 ? (
        <Group x={-229} y={-222}>
          {[-1, 0, 1].map((i) => (
            <Circle key={i} x={i * 48} y={10 * Math.sin(0.32 * age - i)} radius={15} fill={teal} />
          ))}
        </Group>
      ) : (
        <Group y={-180} scale={0.75 + 0.25 * out(age, 7)}>
          <Rect x={-315} y={-82} width={613} height={164} cornerRadius={66} fill={teal} />
          <Path
            points={[
              [-304, 8],
              [-333, 90],
              [-252, 70],
            ]}
            closed
            fill={teal}
          />
          <Text
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONTS.sans}
            fontSize={54}
            fontWeight={900}
            color="#FFFDF4"
          >
            あとで ping するね
          </Text>
        </Group>
      )}
      {age >= 40 && (
        <Group x={93} y={58 + 61 * (1 - out(age - 40, 10))} opacity={out(age - 40)}>
          <Rect x={-211} y={-72} width={422} height={144} cornerRadius={59} fill="#F7CD67" />
          <Path
            points={[
              [196, 8],
              [229, 77],
              [131, 57],
            ]}
            closed
            fill="#F7CD67"
          />
          <Title size={55} color={ink}>
            待ってるね！
          </Title>
        </Group>
      )}
      <Ripples age={age} x={-72} y={-180} color={mint} radius={440} duration={17} />
    </Group>
  );
}

export function Scene6VerbAndChat({ cues }: { cues: CueFrames }) {
  const age = useCurrentFrame();
  const f = age + cues.s6.from;
  const verb = f - cues.s6VerbZoomFrame;
  const example = f - cues.s6ExamplePopFrame;
  const chat = f - cues.s6ChatPopFrame;
  const jargon = f - cues.s6JargonFrame;
  const mark = f - cues.s6JargonUnderlineFrame;
  const intoChat = out(chat + 24, 32);
  const page = out(jargon, 22);
  const scroll = out(age - 25, 94);
  const examplePan = sweep(example - 1, 22);
  return (
    <>
      <Backdrop plate="desk-1983" zoom={1 + 0.2 * scroll - 0.18 * intoChat} />
      {intoChat < 1 && (
        <Group opacity={1 - intoChat} y={-intoChat * 214}>
          <Group
            x={540}
            y={1054 - 406 * scroll - 166 * examplePan}
            rotation={-4 + 5 * scroll + 2 * examplePan}
            scale={0.95 + 0.11 * scroll + 0.06 * examplePan}
            shadow={shadow}
          >
            <Glossary highlight={-1} verb example={examplePan} />
            {verb >= 0 && (
              <Line
                x1={-146}
                x2={-146 + 305 * out(verb, 17)}
                y1={202}
                y2={195}
                stroke={red}
                strokeWidth={10}
              />
            )}
            {example > 0 && (
              <Line
                x1={-259}
                x2={-259 + 126 * out(example, 12)}
                y1={387}
                y2={381}
                stroke={red}
                strokeWidth={9}
              />
            )}
          </Group>
          {verb >= 0 && (
            <Group x={533} y={1143} scale={0.7 + 0.3 * out(verb)} rotation={-4} shadow={shadow}>
              <Paper w={example >= 0 ? 690 : 452} h={141} yellow />
              <Title size={69} color={ink}>
                {example >= 0 ? 'ホストXに ping' : '動詞で使う'}
              </Title>
            </Group>
          )}
        </Group>
      )}
      {intoChat > 0 && (
        <Group opacity={intoChat * (1 - page)} x={253 * (1 - intoChat) - 277 * page} rotation={-9 * page}>
          <Handset age={chat} />
        </Group>
      )}
      {page > 0 && (
        <Group
          opacity={page}
          x={541 + 301 * (1 - page)}
          y={835 - 104 * out(jargon, 154)}
          rotation={6 - 10 * out(jargon, 160)}
          scale={0.9 + 0.13 * sweep(mark + 29, 66)}
          shadow={shadow}
        >
          <Paper w={941} h={827} />
          <Title y={-279} size={90} color={ink} font={FONTS.docSerif}>
            The Jargon File
          </Title>
          <Line x1={-399} x2={399} y1={-175} y2={-175} stroke={ink} strokeWidth={4} />
          <Title y={-61} size={127} color={teal} font={FONTS.docSerif}>
            ping
          </Title>
          <Title y={123} size={68} color={ink} font={FONTS.docSerif}>
            To get the attention of.
          </Title>
          <Line x1={-380} x2={-380 + 761 * out(mark, 21)} y1={189} y2={178} stroke={red} strokeWidth={10} />
          <Group opacity={out(mark, 11)}>
            <Title y={281} size={69} color={red}>
              相手の注意を引く
            </Title>
          </Group>
        </Group>
      )}
      <Dust />
    </>
  );
}
