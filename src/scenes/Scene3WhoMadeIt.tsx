import { Group, Rect, Text, useCurrentFrame } from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import {
  Backdrop,
  Dust,
  Paper,
  Stamp,
  Title,
  gold,
  ink,
  mint,
  out,
  red,
  shadow,
  sweep,
  teal,
} from '../components/Studio';
import { FanfoldPaper, RubberStamp, TerminalCursorLine } from '../components/TerminalPrimitives';
import { FONTS } from '../theme';
import type { CueFrames } from '../sfx';
import { Packet } from './Scene2WhatIsPing';

// A short explanatory listing. Not a transcription of the original source.
const listing = [
  '/* UNIX  —  ICMP echo */',
  'fd = open_raw_icmp();',
  'packet.type = 8;',
  'packet.time = now();',
  'send(fd, packet);',
  'reply = receive(fd);',
  'if (reply.type == 0) {',
  '  rtt = now() - reply.time;',
  '  print(rtt);',
  '}',
];

function Listing({ f, cues }: { f: number; cues: CueFrames }) {
  const age = f - cues.s3CodeFrame;
  const kernel = f - cues.s3KernelShiftFrame;
  const count = f - cues.s3CountStartFrame;
  const shock = f - cues.s3ShockFrame;
  const typed = listing.length * sweep(age - 2, cues.s3CountStartFrame - cues.s3CodeFrame);
  const n = sweep(count, cues.s3CountEndFrame - cues.s3CountStartFrame);
  const scroll = typed * 32 + 124 * out(count, 94);
  return (
    <Group y={1920 * (1 - out(age, 15))}>
      <Backdrop plate="drafting-1983" />
      <Group
        x={540}
        y={934}
        rotation={-2.7 + 4 * out(age, 125)}
        scale={0.93 + 0.055 * out(age, 155)}
        shadow={shadow}
      >
        <Group x={-540} y={-960} clip={{ width: 1080, height: 1920 }}>
          <FanfoldPaper scrollY={scroll} />
          <Group y={598 - scroll}>
            <Title x={540} y={-126} size={49} color={teal}>
              UNIX ／ コードのイメージ
            </Title>
            {listing.map((line, i) => {
              const active = Math.floor(typed) === i;
              const text = line.slice(0, Math.max(0, Math.ceil((typed - i) * line.length)));
              return i > typed ? null : (
                <Group key={i} x={96} y={i * 78}>
                  <Text y={-44} fontFamily={FONTS.latin} fontSize={40} color={teal}>
                    {String(i + 1).padStart(2, '0')}
                  </Text>
                  <TerminalCursorLine
                    x={84}
                    y={0}
                    text={text}
                    fontSize={46}
                    color={i === 1 ? red : ink}
                    cursorColor={red}
                    cursorVisible={active}
                  />
                </Group>
              );
            })}
          </Group>
        </Group>
      </Group>
      {kernel >= 0 && count < 0 && <Stamp age={kernel} y={1134} text="OS 側も自作" width={552} />}
      {count >= 0 && (
        <Group x={520} y={987 + 430 * (1 - out(count, 19))} rotation={-4} shadow={shadow}>
          <Paper w={835} h={424} yellow />
          <Title y={-112} size={67} color={ink}>
            ひと晩で
          </Title>
          <Title y={52} size={132} color={red}>
            {'約 ' + Math.round(1000 * n).toLocaleString('en-US') + ' 行'}
          </Title>
        </Group>
      )}
      <Stamp age={shock} text="ひと晩！" y={605} angle={7} width={441} />
    </Group>
  );
}

export function Scene3WhoMadeIt({ cues }: { cues: CueFrames }) {
  const age = useCurrentFrame();
  const f = age + cues.s3.from;
  const july = f - cues.s3StampJulFrame;
  const mills = f - cues.s3MillsFrame;
  const demo = f - cues.s3DemoFrame;
  const code = f - cues.s3CodeFrame;
  const turn = sweep(july + 10);
  const t = (demo % 92) / 92;
  return (
    <>
      {code < 16 && (
        <>
          <Backdrop plate="lab" zoom={1.05 + 0.31 * out(age, 207)} y={42 * out(age, 190)} dim={0.06} />
          <Dust />
          <Group x={513 - 1200 * turn} y={1020 + 155 * (1 - out(age, 29))} rotation={-4} shadow={shadow}>
            <Paper w={830} h={318} />
            <Title y={-77} size={83} font={FONTS.docSerif} color={ink}>
              Mike Muuss
            </Title>
            <Line x1={-340} x2={340} y1={0} y2={0} stroke={red} strokeWidth={4} />
            <Title y={67} size={52} color={teal}>
              アメリカ弾道研究所
            </Title>
            {f >= cues.s3StampDecFrame && (
              <RubberStamp
                x={40}
                y={-237}
                scale={1.34 + 0.5 * (1 - out(f - cues.s3StampDecFrame, 7))}
                label="1983.12"
                rotation={8}
              />
            )}
          </Group>
          {turn > 0 && (
            <Group
              x={540 + 1200 * (1 - turn)}
              y={851 + 55 * out(july, 112) - 167 * sweep(demo - 6, 80)}
              rotation={4 - 7 * out(july, 223)}
              scale={0.86 + 0.14 * out(mills, 173)}
              shadow={shadow}
            >
              <Paper w={956} h={1130} />
              <RubberStamp x={-348} y={-396} label="1983.07" scale={1.48} color={teal} />
              <Title x={211} y={-355} color={red} size={64}>
                夏の会議
              </Title>
              <Line x1={-390} x2={390} y1={-246} y2={-246} stroke={ink} strokeWidth={3} />
              <Group opacity={out(mills, 12)} y={46 * (1 - out(mills))}>
                <Title y={-121} size={113} font={FONTS.docSerif} color={ink}>
                  Dave Mills
                </Title>
                <Title y={6} size={56} color={teal}>
                  デイブ・ミルズ
                </Title>
              </Group>
              {demo >= 0 && (
                <Group y={291} scale={0.8 + 0.2 * out(demo)} opacity={out(demo)}>
                  <Rect x={-421} y={-163} width={842} height={343} fill="#092D2A" />
                  <Title size={58} y={-77} font={FONTS.latin} color={mint}>
                    FUZZBALL
                  </Title>
                  <Line x1={-320} y1={14} x2={320} y2={14} stroke={gold} strokeWidth={5} dash={[15, 12]} />
                  <Group y={14} scale={0.78}>
                    <Packet x={390 * -Math.cos(t * Math.PI * 2)} y={0} color={t < 0.5 ? gold : mint} />
                  </Group>
                  <Title y={103} size={44}>
                    {demo < 56 ? '小型計算機' : 'エコー要求で遅れを計測'}
                  </Title>
                </Group>
              )}
            </Group>
          )}
        </>
      )}
      {code >= 0 && <Listing f={f} cues={cues} />}
    </>
  );
}
