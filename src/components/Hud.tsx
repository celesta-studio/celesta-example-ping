import {
  Easings,
  Group,
  Rect,
  Span,
  Text,
  interpolate,
  spring,
  useCurrentFrame,
  useTextMetrics,
} from '@celesta.studio/react';
import { SCENE_META, type SceneId, type SubtitleCue, type VoiceBundle } from '../script';
import { COLORS, FONTS, FPS, SAFE, opticalCenterX } from '../theme';

const SCENE_ORDER: readonly SceneId[] = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'];

function activeSceneAt(voice: VoiceBundle, frame: number): { id: SceneId; localFrame: number } {
  for (const id of SCENE_ORDER) {
    const r = voice.sceneRange(id);
    if (frame >= r.from && frame < r.from + r.durationInFrames) {
      return { id, localFrame: frame - r.from };
    }
  }
  const last = voice.sceneRange('s7');
  return { id: 's7', localFrame: Math.max(0, frame - last.from) };
}

function activeSubtitleAt(cues: readonly SubtitleCue[], frame: number): { cue: SubtitleCue; index: number } | null {
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    if (frame >= cue.from && frame < cue.from + cue.durationInFrames) {
      return { cue, index: i };
    }
  }
  return null;
}

/** Key terms highlighted in accent colors inside dialogue subtitles */
const HIGHLIGHTS: readonly string[] = [
  'Packet INternet Groper',
  'Packet internet groper',
  '「略語じゃない」',
  '「エコー要求」',
  '「エコー応答」',
  '「二人とも正しいのかも」',
  '「ping は動詞としても使われる」',
  '「ホストXが動いてるか ping して」',
  '「あとで ping するね」',
  '「相手の注意を引く」',
  '「聞いた中で最高の ping の話」',
  '「ピン」',
  '「実は略語じゃない」',
  'マイク・ミュース',
  'デイブ・ミルズ',
  'Jargon File',
  'RFC 1208',
  'RFC 792',
  '1983年12月',
  '1981年',
  '1991年',
  '本当にソナー',
  '名前が先、使い方があと',
  '弾道研究所',
  '一度も出てこない',
  'ソナー',
  'ひと晩',
  '千行',
  'UNIX',
  'OS 側',
  '接触の悪いところ',
  '略語',
  'ping',
];

/** Deliberate two-line breaks for longer chunks so subtitle placards stay bold and compact */
const SUBTITLE_BREAKS: Record<string, string> = {
  'Packet INternet Groper の略なのだ！': 'Packet INternet Groper\nの略なのだ！',
  'ping は、相手に小さなパケットを送って、': 'ping は、相手に小さな\nパケットを送って、',
  '1981年の RFC 792 で決められたものよ。': '1981年の RFC 792 で\n決められたものよ。',
  '1983年12月、アメリカの弾道研究所でのことよ。': '1983年12月、アメリカの\n弾道研究所でのことよ。',
  'エコー要求で通信の遅れを測っている話をしたの。': 'エコー要求で通信の遅れを\n測っている話をしたの。',
  'ミュースはそれを UNIX で動かそうと、': 'ミュースはそれを\nUNIX で動かそうと、',
  'OS 側に足りなかった仕組みまで自分で書いた。': 'OS 側に足りなかった仕組みまで\n自分で書いた。',
  '音を出して、跳ね返ってくるまでの時間で相手を探る。': '音を出して、跳ね返ってくるまでの\n時間で相手を探る。',
  '本人は、自分にとってはソナーのたとえで、': '本人は、自分にとっては\nソナーのたとえで、',
  '実際、1991年の用語集 RFC 1208 には': '実際、1991年の用語集\nRFC 1208 には',
  '「Packet internet groper」って載ってるの。': '「Packet internet groper」\nって載ってるの。',
  'ミュースも、ミルズがこの言い方を考えたって': 'ミュースも、ミルズがこの言い方を\n考えたって',
  'しかも同じ用語集には、こんな一文もあるの。': 'しかも同じ用語集には、\nこんな一文もあるの。',
  '例文は「ホストXが動いてるか ping して」。': '例文は「ホストXが動いてるか\nping して」。',
  'チャットで「あとで ping するね」って言うのも、': 'チャットで「あとで ping するね」\nって言うのも、',
  'ハッカーの用語集 Jargon File には、': 'ハッカーの用語集\nJargon File には、',
  '「相手の注意を引く」って意味まで載ってるわ。': '「相手の注意を引く」って\n意味まで載ってるわ。',
  'ミュースが「聞いた中で最高の ping の話」': 'ミュースが「聞いた中で\n最高の ping の話」',
  'ある管理者は、ping の結果を音声合成につないで、': 'ある管理者は、ping の結果を\n音声合成につないで、',
  'それをオフィスのスピーカーで大音量にして、': 'それをオフィスのスピーカーで\n大音量にして、',
  '建物中のケーブルを揺らして回ったの。': '建物中のケーブルを\n揺らして回ったの。',
  'ほかにも「実は略語じゃない」言葉、': 'ほかにも「実は略語じゃない」\n言葉、',
  '知ってたらコメントで教えてほしいのだ！': '知ってたらコメントで\n教えてほしいのだ！',
};

function renderHighlighted(text: string, accentColor: string) {
  for (const kw of HIGHLIGHTS) {
    const idx = text.indexOf(kw);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const after = text.slice(idx + kw.length);
      return (
        <>
          {before}
          <Span color={accentColor}>{kw}</Span>
          {after}
        </>
      );
    }
  }
  return text;
}

/**
 * Top-left Q-tag (章立て札) — crisp mechanical slide-in on Q scenes (S2..S6).
 */
export function QTagHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const { id, localFrame } = activeSceneAt(voice, frame);
  const meta = SCENE_META[id];
  if (!meta.qTag) return null;

  const qIndex = ['s2', 's3', 's4', 's5', 's6'].indexOf(id) + 1;
  const enter = interpolate(localFrame, [0, 12], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slideX = interpolate(enter, [0, 1], [-56, 0]);
  const isPaperScene = id === 's3';

  const labelStyle = {
    fontFamily: FONTS.sans,
    fontSize: 28,
    fontWeight: 800,
  } as const;
  const labelW = useTextMetrics(meta.qTag, labelStyle).width;
  const boxW = Math.ceil(labelW) + 46;

  return (
    <Group x={SAFE.left + slideX} y={SAFE.top - 12} opacity={enter}>
      <Rect
        x={0}
        y={0}
        width={78}
        height={58}
        fill={isPaperScene ? COLORS.stampRed : COLORS.phosphor}
      />
      <Text
        x={39}
        y={29}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONTS.latin}
        fontSize={28}
        fontWeight={700}
        color={isPaperScene ? '#FFFDF8' : '#051209'}
      >
        {`Q.${qIndex}`}
      </Text>
      <Rect
        x={78}
        y={0}
        width={boxW}
        height={58}
        fill={isPaperScene ? '#171C18F2' : '#0A1710EE'}
        stroke={isPaperScene ? COLORS.ink : COLORS.phosphor}
        strokeWidth={2}
      />
      <Text
        x={100}
        y={29}
        anchorY={0.5}
        style={labelStyle}
        color="#F4FAF6"
      >
        {meta.qTag}
      </Text>
    </Group>
  );
}

/**
 * Cutout editorial subtitles (inspired by Episode 1's DialogueSub):
 * - No speaker nameplate tabs; speakers are instantly clear by voice + placard ground/accent.
 * - Zunda (listener): warm sticky-note yellow placard with dark ink & stamp-red keyword highlight.
 * - Metan (explainer): dark CRT obsidian placard with phosphor border, ivory text & phosphor/amber keyword highlight.
 * - Auto-measured via useTextMetrics with snappy spring pop and gentle alternating tilt.
 */
export function SubtitleHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const hit = activeSubtitleAt(voice.subtitles, frame);
  if (!hit) return null;

  const { cue, index } = hit;
  const age = frame - cue.from;
  const isZunda = cue.speaker === 'zunda';
  const copy = SUBTITLE_BREAKS[cue.text] ?? cue.text;

  const style = {
    fontFamily: FONTS.sans,
    fontWeight: 900,
    fontSize: 52,
    lineHeight: 68,
    align: 'center' as const,
    lineBreak: 'phrase' as const,
  };

  const metrics = useTextMetrics(copy, style, { maxWidth: SAFE.width - 72 });
  const padX = 56;
  const padY = 30;
  const width = Math.min(SAFE.width, Math.ceil(metrics.width) + padX);
  const height = Math.ceil(metrics.height) + padY;

  const pop = spring({
    frame: age + 1,
    fps: FPS,
    config: { stiffness: 480, damping: 24, mass: 0.72 },
  });
  const fitScale = Math.min(1, SAFE.width / width);
  const scale = fitScale * (0.91 + 0.09 * pop);
  const tilt = (index % 2 ? 1 : -1) * (isZunda ? 1.4 : 0.6);
  const riseY = 22 * (1 - pop);

  const textOffsetX = opticalCenterX(copy, 0, 52);

  return (
    <Group
      x={SAFE.cx}
      y={1468 + riseY}
      rotation={tilt}
      scale={scale}
    >
      {/* Crisp hard drop shadow */}
      <Rect
        x={7}
        y={10}
        anchorX={0.5}
        anchorY={0.5}
        width={width}
        height={height}
        fill="#03080590"
      />

      {isZunda ? (
        <>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={width}
            height={height}
            fill="#F6DF78FA"
            stroke="#B69422"
            strokeWidth={3}
          />
          <Text
            x={textOffsetX}
            y={0}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={SAFE.width - 72}
            style={style}
            color="#111512"
          >
            {renderHighlighted(copy, '#B5261B')}
          </Text>
        </>
      ) : (
        <>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={width}
            height={height}
            fill="#0A140EF5"
            stroke={COLORS.phosphor}
            strokeWidth={3}
          />
          <Text
            x={textOffsetX}
            y={0}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={SAFE.width - 72}
            style={style}
            color="#F4FFF8"
          >
            {renderHighlighted(copy, COLORS.terminalAmber)}
          </Text>
        </>
      )}
    </Group>
  );
}

/**
 * Compact auto-sized primary source credit strip centered cleanly at the bottom safe edge.
 */
export function CreditHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const { id } = activeSceneAt(voice, frame);
  const meta = SCENE_META[id];
  if (!meta.credit) return null;

  const text = `SOURCE: ${meta.credit}`;
  const style = { fontFamily: FONTS.mono, fontSize: 20, fontWeight: 600 } as const;
  const textW = useTextMetrics(text, style).width;
  const boxW = Math.min(SAFE.width, Math.ceil(textW) + 42);

  return (
    <Group x={SAFE.cx} y={1618}>
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={boxW}
        height={38}
        fill="#08120CE8"
      />
      <Text
        anchorX={0.5}
        anchorY={0.5}
        style={style}
        color="#D8F5E2"
      >
        {text}
      </Text>
    </Group>
  );
}
