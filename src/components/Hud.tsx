import {
  Easings,
  Group,
  Rect,
  Span,
  Text,
  progress,
  useCurrentFrame,
  useTextMetrics,
} from '@celesta.studio/react';
import { SCENE_META, type SceneId, type VoiceBundle } from '../script';
import { FONTS, opticalCenterX } from '../theme';
import { Paper, Title, shadow } from './Studio';

function activeSceneAt(voice: VoiceBundle, frame: number) {
  const scene =
    voice.plan.scenes.find((s) => s.from <= frame && frame < s.from + s.durationInFrames) ??
    voice.plan.scenes[0];
  return { id: scene.id as SceneId, localFrame: frame - scene.from };
}

const CLOSE_UPS: Partial<Record<SceneId, string>> = { s3: 's3_03', s5: 's5_03' };

export function QTagHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const { id, localFrame } = activeSceneAt(voice, frame);
  const q = SCENE_META[id].qTag;
  if (!q) return null;
  const width = useTextMetrics(q, { fontFamily: FONTS.sans, fontSize: 52, fontWeight: 900 }).width + 186;
  const dock = progress(localFrame, 25, 19, Easings.easeInOutExpo);
  const open = progress(localFrame, 0, 9, Easings.easeOutBack);
  const closeUp = CLOSE_UPS[id];
  const retract =
    id === 's6'
      ? progress(localFrame, 44, 12)
      : closeUp
        ? progress(frame, voice.lineOf(closeUp).from - 9, 13)
        : 0;
  return (
    <Group
      opacity={1 - retract}
      x={520 + (64 + width * 0.32 - 520) * dock}
      y={660 - 424 * dock - 60 * open}
      rotation={-2 + 2 * dock}
      scale={(0.83 + 0.17 * open) * (1 - 0.36 * dock)}
      shadow={shadow}
    >
      <Paper w={width} h={112} />
      <Rect x={-width / 2} y={-56} width={132} height={112} fill="#963523" />
      <Title x={-width / 2 + 66} size={53} font={FONTS.latin}>
        {'Q.' + (Number(id[1]) - 1)}
      </Title>
      <Title x={66} size={52} color="#302315">
        {q}
      </Title>
    </Group>
  );
}

const keyWords = [
  'Packet INternet Groper',
  'Packet internet groper',
  '略語じゃない',
  'マイク・ミュース',
  'デイブ・ミルズ',
  'エコー要求',
  'エコー応答',
  '通信の遅れ',
  '一度も',
  '小さなパケット',
  '1981年',
  '1983年12月',
  '1991年',
  'RFC 1208',
  'RFC 792',
  '弾道研究所',
  'ひと晩',
  '千行',
  'UNIX',
  'OS 側',
  '人づて',
  'ソナー',
  '動詞',
  'Jargon File',
  '相手の注意を引く',
  '音声合成',
  '1秒',
  'ピン',
  '止まった',
  '接触の悪いところ',
  '名前が先',
  '使い方があと',
  'コメント',
  '略語',
  'ping',
];

const breaks: Record<string, string> = {
  'Packet INternet Groper の略なのだ！': 'Packet INternet Groper\nの略なのだ！',
  '「略語じゃない」って書いてるのよ。': '「略語じゃない」って\n書いてるのよ。',
  'アメリカの弾道研究所でのことよ。': 'アメリカの\n弾道研究所でのことよ。',
  '研究者デイブ・ミルズが会議で、': '研究者デイブ・ミルズが\n会議で、',
  'OS 側に足りなかった仕組みまで': 'OS 側に足りなかった\n仕組みまで',
  '「ホストXが動いてるか ping して」。': '「ホストXが動いてるか\nping して」。',
  '「ping は動詞としても使われる」。': '「ping は動詞としても\n使われる」。',
  'コメントで教えてほしいのだ！': 'コメントで\n教えてほしいのだ！',
};

export function SubtitleHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const cue = voice.subtitles.find((c) => frame >= c.from && frame < c.from + c.durationInFrames);
  if (!cue) return null;
  const copy = breaks[cue.text] ?? cue.text;
  const zunda = cue.speaker === 'zunda';
  const light = cue.scene === 's4' || (cue.scene === 's7' && frame < voice.lineOf('s7_07').from);
  const keyword = keyWords.find((k) => copy.includes(k));
  const i = keyword ? copy.indexOf(keyword) : 0;
  const accent = light ? (zunda ? '#BFFF9A' : '#FFDC72') : zunda ? '#85311B' : '#095964';
  const style = {
    fontFamily: FONTS.sans,
    fontSize: 83,
    fontWeight: 900,
    lineHeight: 107,
    align: 'center',
    lineBreak: 'phrase',
    stroke: light ? { paint: { type: 'solid' as const, color: '#07131B' }, width: 5 } : undefined,
  } as const;
  const metrics = useTextMetrics(copy, style);
  const age = frame - cue.from;
  const pop = progress(age, 0, 7, Easings.easeOutBack);
  const scale = Math.min(1, 827 / (metrics.width + 32)) * (0.94 + 0.06 * pop);
  return (
    <Group
      x={516}
      y={1410 + 22 * (1 - pop)}
      scale={scale}
      rotation={light ? 0 : zunda ? -1.4 : 0.65}
      shadow={shadow}
    >
      {!light && <Paper w={metrics.width + 68} h={metrics.height + 25} yellow={zunda} />}
      <Text
        x={opticalCenterX(copy, 0, 83)}
        anchorX={0.5}
        anchorY={0.5}
        style={style}
        color={light ? '#FFFDF3' : '#211C17'}
      >
        {keyword ? (
          <>
            {copy.slice(0, i)}
            <Span color={accent}>{keyword}</Span>
            {copy.slice(i + keyword.length)}
          </>
        ) : (
          copy
        )}
      </Text>
    </Group>
  );
}

export function CreditHud({ voice }: { voice: VoiceBundle }) {
  const { id } = activeSceneAt(voice, useCurrentFrame());
  const credit = SCENE_META[id].credit;
  if (!credit) return null;
  const label = credit + '  ｜  映像はイメージ';
  const style = { fontFamily: FONTS.mono, fontSize: 24, fontWeight: 700 } as const;
  const w = useTextMetrics(label, style).width + 34;
  return (
    <Group x={514} y={1604} scale={Math.min(1, 850 / (w + 82))}>
      <Rect x={-(w + 82) / 2} y={-23} width={w + 82} height={46} fill="#0C1418E6" />
      <Rect x={-(w + 82) / 2} y={-23} width={82} height={46} fill="#FFD277" />
      <Title size={24} color="#252016" x={-w / 2}>
        出典
      </Title>
      <Text x={41} anchorX={0.5} anchorY={0.5} style={style} color="#FFFBEC">
        {label}
      </Text>
    </Group>
  );
}
