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
 * Center-stage Q-card bumper -> smooth dock into top-left corner (S2..S6).
 * Appears right in the viewer's central gaze for ~1 second so every new question is
 * immediately perceived, then glides neatly up into the corner as a chapter indicator.
 */
export function QTagHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const { id, localFrame } = activeSceneAt(voice, frame);
  const meta = SCENE_META[id];
  if (!meta.qTag) return null;

  const qIndex = ['s2', 's3', 's4', 's5', 's6'].indexOf(id) + 1;
  const isPaperScene = id === 's3';

  // Phase 1 (0..10f): snappy pop-in at screen center
  const pop = spring({
    frame: localFrame + 1,
    fps: FPS,
    config: { stiffness: 420, damping: 26, mass: 0.78 },
  });

  // Phase 2 (30..48f): smooth glide & scale down from center to top-left corner dock
  const dockP = interpolate(localFrame, [30, 48], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Accent bar sweep along bottom edge while held at center
  const barSweep = interpolate(localFrame, [4, 24], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const labelStyle = {
    fontFamily: FONTS.sans,
    fontSize: 52,
    fontWeight: 900,
  } as const;
  const labelW = useTextMetrics(meta.qTag, labelStyle).width;
  const badgeW = 132;
  const bodyW = Math.ceil(labelW) + 80;
  const cardW = badgeW + bodyW;
  const cardH = 122;

  const centerScale = Math.min(1, SAFE.width / cardW) * (0.86 + 0.14 * pop);
  const dockedScale = 0.5;
  const scale = interpolate(dockP, [0, 1], [centerScale, dockedScale]);

  // Anchor is card center -> interpolate from dead-center gaze (540, 780) to top-left dock
  const dockedCx = SAFE.left + (cardW * dockedScale) / 2;
  const dockedCy = SAFE.top - 12 + (cardH * dockedScale) / 2;
  const x = interpolate(dockP, [0, 1], [SAFE.cx, dockedCx]);
  const y = interpolate(dockP, [0, 1], [780, dockedCy]);
  const tilt = interpolate(dockP, [0, 1], [-1.2 * (1 - pop * 0.4), 0]);

  const accentColor = isPaperScene ? COLORS.stampRed : COLORS.phosphor;

  return (
    <Group
      x={x}
      y={y}
      scale={scale}
      rotation={tilt}
      shadow={{ color: '#020704D8', blur: 32, offsetX: 0, offsetY: 14 }}
    >
      {/* Crisp hard drop shadow for tactile cutout separation */}
      <Rect
        x={-cardW / 2 + 12}
        y={-cardH / 2 + 14}
        width={cardW}
        height={cardH}
        fill="#020704CC"
      />

      {/* Outer high-contrast rim so card pops cleanly over both dark CRT and light paper */}
      <Rect
        x={-cardW / 2 - 5}
        y={-cardH / 2 - 5}
        width={cardW + 10}
        height={cardH + 10}
        fill={isPaperScene ? '#FFFDF8' : '#051209'}
      />

      {/* Q.# left accent block */}
      <Rect
        x={-cardW / 2}
        y={-cardH / 2}
        width={badgeW}
        height={cardH}
        fill={accentColor}
      />
      <Text
        x={-cardW / 2 + badgeW / 2}
        y={0}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONTS.latin}
        fontSize={54}
        fontWeight={700}
        color={isPaperScene ? '#FFFDF8' : '#051209'}
      >
        {`Q.${qIndex}`}
      </Text>

      {/* Main question body block */}
      <Rect
        x={-cardW / 2 + badgeW}
        y={-cardH / 2}
        width={bodyW}
        height={cardH}
        fill={isPaperScene ? '#141915FF' : '#09150EFF'}
        stroke={accentColor}
        strokeWidth={4}
      />
      <Text
        x={-cardW / 2 + badgeW + 38}
        y={0}
        anchorY={0.5}
        style={labelStyle}
        color="#F4FFF8"
      >
        {meta.qTag}
      </Text>

      {/* Animated progress underline sweep */}
      <Rect
        x={-cardW / 2 + badgeW}
        y={cardH / 2 - 9}
        width={Math.max(4, bodyW * barSweep)}
        height={9}
        fill={accentColor}
      />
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
 * Authoritative primary source credit badge centered cleanly at the bottom safe edge.
 * Features a distinct left "出典" accent tab and crisp bordered frame so sources read
 * clearly over dark CRT, 1983 lab desk, and light fanfold paper alike.
 */
export function CreditHud({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const { id, localFrame } = activeSceneAt(voice, frame);
  const meta = SCENE_META[id];
  if (!meta.credit) return null;

  const isPaperScene = id === 's3';
  const enter = interpolate(localFrame, [0, 10], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tagLabel = '出典';
  const bodyText = meta.credit;
  const tagW = 68;
  const barH = 44;
  const bodyStyle = {
    fontFamily: FONTS.mono,
    fontSize: 22,
    fontWeight: 700,
  } as const;
  const bodyTextW = useTextMetrics(bodyText, bodyStyle).width;
  const bodyW = Math.min(SAFE.width - tagW, Math.ceil(bodyTextW) + 34);
  const totalW = tagW + bodyW;

  const accentBg = isPaperScene ? COLORS.stampRed : COLORS.terminalAmber;
  const accentFg = isPaperScene ? '#FFFDF8' : '#09100C';
  const borderColor = isPaperScene ? COLORS.stampRed : COLORS.phosphor;

  return (
    <Group
      x={SAFE.cx}
      y={1622 + (1 - enter) * 10}
      scale={0.96 + 0.04 * enter}
    >
      {/* Crisp hard drop shadow */}
      <Rect
        x={-totalW / 2 + 5}
        y={-barH / 2 + 6}
        width={totalW}
        height={barH}
        fill="#020704A0"
      />

      {/* Left "出典" accent tag */}
      <Rect
        x={-totalW / 2}
        y={-barH / 2}
        width={tagW}
        height={barH}
        fill={accentBg}
      />
      <Text
        x={-totalW / 2 + tagW / 2}
        y={0}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONTS.sans}
        fontSize={21}
        fontWeight={900}
        color={accentFg}
      >
        {tagLabel}
      </Text>

      {/* Main bordered source bar */}
      <Rect
        x={-totalW / 2 + tagW}
        y={-barH / 2}
        width={bodyW}
        height={barH}
        fill={isPaperScene ? '#141915F8' : '#0A1911F5'}
        stroke={borderColor}
        strokeWidth={2}
      />
      <Text
        x={-totalW / 2 + tagW + bodyW / 2}
        y={0}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={bodyW - 20}
        style={bodyStyle}
        color="#F4FFF8"
      >
        {bodyText}
      </Text>
    </Group>
  );
}
