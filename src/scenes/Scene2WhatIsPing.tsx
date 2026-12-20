import { Easings, Group, Image, Rect, Text, progress, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Path, parseSvgPath, pointOnPath } from '@celesta.studio/shapes';
import {
  Backdrop,
  Dust,
  Page,
  Ripples,
  Stamp,
  Title,
  glow,
  gold,
  ink,
  mint,
  out,
  shadow,
  sweep,
  teal,
} from '../components/Studio';
import { TerminalCursorLine } from '../components/TerminalPrimitives';
import { FONTS } from '../theme';
import type { CueFrames } from '../sfx';

const cable = parseSvgPath('M 282 610 C 282 1060 785 515 785 1070');

function Machine({ label, x, y, active }: { label: string; x: number; y: number; active: boolean }) {
  return (
    <Group x={x} y={y} shadow={shadow}>
      <Group clip={{ x: -215, y: -181, width: 430, height: 392, cornerRadius: 26 }}>
        <Image src="./assets/terminal.jpg" x={-227} y={-315} width={454} height={807} />
      </Group>
      <Group glow={glow}>
        <Title size={55} color={active ? mint : '#D5E6DC'}>
          {label}
        </Title>
        <Circle x={-18} y={75} radius={16} fill={active ? mint : '#274135'} />
      </Group>
    </Group>
  );
}

export function Packet({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <Group x={x} y={y} rotation={-9} shadow={shadow}>
      <Rect x={-52} y={-37} width={104} height={74} fill={color} stroke="#FFF6E0" strokeWidth={5} />
      <Path
        points={[
          [-50, -35],
          [0, 5],
          [50, -35],
        ]}
        stroke={ink}
        strokeWidth={5}
      />
    </Group>
  );
}

function Network({ f, cues }: { f: number; cues: CueFrames }) {
  const req = cues.s2ReqFrame;
  const rep = cues.s2RepFrame;
  const clock = f - cues.s2TimeLineFrame;
  const intro = f < req;
  const send = intro ? cues.s2.from + 36 : req;
  const reply = intro ? send + 50 : rep;
  const back = f >= reply;
  const age = f - (back ? reply : send);
  const t = progress(age, 0, intro ? 40 : 54, Easings.easeInOutCubic);
  const p = back ? 1 - t : t;
  const dot = pointOnPath(cable, p);
  const color = back ? mint : gold;
  const follow = (intro ? 0.16 : 0.31) * sweep(f - send + 10);
  const start = sweep(f - cues.s2.from, 35);
  const z = 2.5 - 1.5 * start + follow;
  const cx = 282 + 258 * start + (dot.x - 540) * follow;
  const cy = 510 + 305 * start + (dot.y - 815) * follow;
  const time = out(clock, 14);
  return (
    <>
      <Backdrop plate="drafting-1983" zoom={1 + 0.16 * follow + 0.25 * time} dim={0.22} />
      <Group x={540} y={815} scale={z}>
        <Group x={-cx} y={-cy}>
          <Path commands={cable} y={14} stroke="#00000096" strokeWidth={34} />
          <Path commands={cable} stroke="#9E5410" strokeWidth={30} />
          <Path commands={cable} y={-4} stroke="#F4AC33" strokeWidth={22} />
          <Path commands={cable} y={-9} stroke="#FFE38D" strokeWidth={6} />
          <Machine x={282} y={450} label={start < 0.8 ? '' : '自分'} active={p < 0.05} />
          <Machine x={785} y={1135} label="相手" active={p > 0.95} />
          {age >= 0 && (
            <>
              <Ripples
                x={dot.x}
                y={dot.y}
                age={age - (intro ? 38 : 52)}
                radius={184}
                duration={21}
                color={color}
              />
              <Packet x={dot.x} y={dot.y} color={color} />
            </>
          )}
        </Group>
      </Group>
      {age >= 0 && (
        <Group x={back ? 756 : 304} y={back ? 512 : 1100} shadow={shadow} scale={0.85 + 0.15 * out(age)}>
          <Title color={color} size={64}>
            {intro ? (back ? '返事' : 'パケット') : back ? 'エコー応答' : 'エコー要求'}
          </Title>
          {!intro && (
            <Title size={41} font={FONTS.latin} y={79}>
              {back ? 'Type 0' : 'Type 8'}
            </Title>
          )}
        </Group>
      )}
      {clock >= 0 && (
        <Group opacity={time}>
          <Backdrop plate="terminal" zoom={1.35 - 0.31 * time + 0.15 * sweep(clock - 73, 100)} />
          <Group x={540} y={745} glow={glow} opacity={1 - out(f - cues.s2RfcEnterFrame + 7, 12)}>
            <Title size={43} y={-206} font={FONTS.latin} color={mint}>
              $ ping example.com
            </Title>
            <Title size={54} y={-90}>
              往復時間
            </Title>
            <Title size={144} y={40} color={gold} font={FONTS.latin}>
              {(12.3 * sweep(clock - 4, 43)).toFixed(1) + ' ms'}
            </Title>
            <Line x1={-325} y1={163} x2={325} y2={163} stroke="#396455" strokeWidth={4} />
            <Circle
              x={-325 + 650 * (1 - Math.abs((clock % 60) / 30 - 1))}
              y={163}
              radius={15}
              anchorX={0.5}
              anchorY={0.5}
              fill={mint}
            />
            {clock > 103 && (
              <Title y={221} size={44} color={mint}>
                応答あり
              </Title>
            )}
          </Group>
        </Group>
      )}
    </>
  );
}

export function Scene2WhatIsPing({ cues }: { cues: CueFrames }) {
  const f = useCurrentFrame() + cues.s2.from;
  const rfc = f - cues.s2RfcEnterFrame;
  const search = f - cues.s2SearchTypeStart;
  const zero = f - cues.s2ZeroHitsFrame;
  const focus = sweep(search + 20, 34);
  const scan = progress(search, 10, 90, Easings.easeInOutCubic);
  return (
    <>
      {rfc < 25 && <Network f={f} cues={cues} />}
      {rfc >= 0 && (
        <Group opacity={progress(rfc, 0, 23, Easings.easeInOutSine)} y={170 * (1 - out(rfc, 24))}>
          <Backdrop plate="desk-1983" zoom={1 + 0.1 * focus} />
          <Group
            x={540}
            y={1080 - 0.38 * rfc - 345 * scan}
            rotation={-4 + 5 * focus}
            scale={0.95 + 0.1 * focus}
            shadow={shadow}
          >
            <Page masthead="Internet Control Message Protocol" folio="J. Postel    /    September 1981" />
            <Title size={135} y={-299} font={FONTS.docSerif} color={ink}>
              RFC 792
            </Title>
            <Rect x={-384} y={-180} width={768 * sweep(rfc - 48, 32)} height={80} fill="#FFDB5D" />
            <Title size={60} y={-141} font={FONTS.docSerif} color={ink}>
              Echo or Echo Reply
            </Title>
            {[
              'Type     8     Echo',
              'Type     0     Echo Reply',
              'Code     0',
              'Checksum',
              'Identifier',
              'Sequence Number',
            ].map((line, i) => (
              <Text
                key={line}
                x={-370}
                y={-32 + 88 * i}
                fontFamily={FONTS.latin}
                fontWeight={600}
                fontSize={46}
                color={i < 2 ? teal : ink}
              >
                {line}
              </Text>
            ))}
          </Group>
          {search >= 0 && (
            <Group x={522} y={810 + 320 * (1 - out(search))} rotation={1} shadow={shadow}>
              <Rect x={-401} y={-82} width={802} height={164} fill="#102A29" />
              <TerminalCursorLine
                x={-337}
                y={27}
                text={'/ ' + 'ping'.slice(0, 1 + Math.floor(search / 4))}
                fontSize={80}
                cursorVisible={search % 30 < 19}
              />
              <Title x={223} size={49} color={gold}>
                {zero >= 0 ? '0 件' : Math.floor(scan * 100) + ' %'}
              </Title>
            </Group>
          )}
          <Stamp age={zero} text="該当なし" y={1080} width={465} />
          <Dust />
        </Group>
      )}
    </>
  );
}
