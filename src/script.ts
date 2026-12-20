import type { DialoguePlan, PlannedDialogueLine, SpeechTiming } from '@celesta.studio/character';
import type { NarratedLine } from '@celesta-plugin/voicevox';

export type SceneId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7';
export type SpeakerId = 'metan' | 'zunda';

export interface ScriptLine {
  id: string;
  scene: SceneId;
  speaker: SpeakerId;
  text: string;
  chunks: readonly string[];
  spokenText: string;
  gap?: number;
}

export interface SceneMeta {
  id: SceneId;
  title: string;
  qTag?: string;
  credit?: string;
}

export const SCENE_META: Record<SceneId, SceneMeta> = {
  s1: {
    id: 's1',
    title: '掴み：ping は略語？',
    credit: 'Mike Muuss, The Story of the PING Program',
  },
  s2: {
    id: 's2',
    title: 'Q. そもそも ping って？',
    qTag: 'そもそも ping って？',
    credit: 'RFC 792 (J. Postel, 1981) / RFC 1208 (1991)',
  },
  s3: {
    id: 's3',
    title: 'Q. 誰が作った？',
    qTag: '誰が作った？',
    credit: 'Mike Muuss, The Story of the PING Program',
  },
  s4: {
    id: 's4',
    title: 'Q. 名前の由来は？',
    qTag: '名前の由来は？',
    credit: 'Mike Muuss, The Story of the PING Program',
  },
  s5: {
    id: 's5',
    title: 'Q. じゃあ略語はウソ？',
    qTag: 'じゃあ略語はウソ？',
    credit: 'RFC 1208 (1991) / Mike Muuss（背景はイメージ）',
  },
  s6: {
    id: 's6',
    title: 'Q. 動詞にもなった？',
    qTag: '動詞にもなった？',
    credit: 'RFC 1208 (1991) / The Jargon File（背景はイメージ）',
  },
  s7: {
    id: 's7',
    title: '締め：本当にソナーになった ping',
    credit: 'Mike Muuss, The Story of the PING Program（背景はイメージ）',
  },
};

export const SCRIPT: readonly ScriptLine[] = [
  // S1: 掴み
  {
    id: 's1_01',
    scene: 's1',
    speaker: 'zunda',
    text: 'ping って、Packet INternet Groper の略なのだ！',
    chunks: ['ping って、', 'Packet INternet Groper の略なのだ！'],
    spokenText: 'ピングって、パケットインターネットグローパーのりゃくなのだ！',
    gap: 0.28,
  },
  {
    id: 's1_02',
    scene: 's1',
    speaker: 'metan',
    text: '作った本人は「略語じゃない」って書いてるのよ。',
    chunks: ['作った本人は', '「略語じゃない」って書いてるのよ。'],
    spokenText: 'つくったほんにんは、「りゃくごじゃない」ってかいてるのよ。',
    gap: 0.36,
  },

  // S2: Q. そもそも ping って？
  {
    id: 's2_01',
    scene: 's2',
    speaker: 'metan',
    text: 'ping は、相手に小さなパケットを送って、返事が来るか確かめる道具よ。',
    chunks: ['ping は、相手に小さなパケットを送って、', '返事が来るか確かめる道具よ。'],
    spokenText: 'ピングは、あいてにちいさなパケットをおくって、へんじがくるかたしかめるどうぐよ。',
    gap: 0.12,
  },
  {
    id: 's2_02',
    scene: 's2',
    speaker: 'metan',
    text: '送るのは「エコー要求」。届いた相手は「エコー応答」を返す。',
    chunks: ['送るのは「エコー要求」。', '届いた相手は「エコー応答」を返す。'],
    spokenText: 'おくるのは、「エコーようきゅう」。とどいたあいては、「エコーおうとう」をかえす。',
    gap: 0.12,
  },
  {
    id: 's2_03',
    scene: 's2',
    speaker: 'metan',
    text: '返事が戻るまでの時間を測れば、通信の遅れも分かるの。',
    chunks: ['返事が戻るまでの時間を測れば、', '通信の遅れも分かるの。'],
    spokenText: 'へんじがもどるまでのじかんをはかれば、つうしんのおくれもわかるの。',
    gap: 0.14,
  },
  {
    id: 's2_04',
    scene: 's2',
    speaker: 'zunda',
    text: 'サーバーが生きてるか、まず ping するのだ。',
    chunks: ['サーバーが生きてるか、', 'まず ping するのだ。'],
    spokenText: 'サーバーがいきてるか、まずピングするのだ。',
    gap: 0.22,
  },
  {
    id: 's2_05',
    scene: 's2',
    speaker: 'metan',
    text: 'このエコー要求と応答は、1981年の RFC 792 で決められたものよ。',
    chunks: ['このエコー要求と応答は、', '1981年の RFC 792 で決められたものよ。'],
    spokenText:
      'このエコーようきゅうとおうとうは、せんきゅうひゃくはちじゅういちねんの、アールエフシー、ななきゅうに、できめられたものよ。',
    gap: 0.12,
  },
  {
    id: 's2_06',
    scene: 's2',
    speaker: 'zunda',
    text: 'じゃあ、ping って名前もそこに書いてあるのだ？',
    chunks: ['じゃあ、ping って名前も', 'そこに書いてあるのだ？'],
    spokenText: 'じゃあ、ピングってなまえもそこにかいてあるのだ？',
    gap: 0.28,
  },
  {
    id: 's2_07',
    scene: 's2',
    speaker: 'metan',
    text: 'それが、一度も出てこないの。',
    chunks: ['それが、一度も出てこないの。'],
    spokenText: 'それが、いちどもでてこないの。',
    gap: 0.42,
  },

  // S3: Q. 誰が作った？
  {
    id: 's3_01',
    scene: 's3',
    speaker: 'metan',
    text: '作ったのはマイク・ミュース。1983年12月、アメリカの弾道研究所でのことよ。',
    chunks: ['作ったのはマイク・ミュース。', '1983年12月、アメリカの弾道研究所でのことよ。'],
    spokenText:
      'つくったのはマイク・ミュース。せんきゅうひゃくはちじゅうさんねんじゅうにがつ、アメリカのだんどうけんきゅうじょでのことよ。',
    gap: 0.14,
  },
  {
    id: 's3_02',
    scene: 's3',
    speaker: 'metan',
    text: 'きっかけは同じ年の夏。研究者デイブ・ミルズが会議で、小型の計算機を使って、エコー要求で通信の遅れを測っている話をしたの。',
    chunks: [
      'きっかけは同じ年の夏。',
      '研究者デイブ・ミルズが会議で、',
      '小型の計算機を使って、',
      'エコー要求で通信の遅れを測っている話をしたの。',
    ],
    spokenText:
      'きっかけはおなじとしのなつ。けんきゅうしゃデイブ・ミルズがかいぎで、こがたのけいさんきをつかって、エコーようきゅうでつうしんのおくれをはかっているはなしをしたの。',
    gap: 0.14,
  },
  {
    id: 's3_03',
    scene: 's3',
    speaker: 'metan',
    text: 'ミュースはそれを UNIX で動かそうと、OS 側に足りなかった仕組みまで自分で書いた。',
    chunks: ['ミュースはそれを UNIX で動かそうと、', 'OS 側に足りなかった仕組みまで自分で書いた。'],
    spokenText:
      'ミュースはそれをユニックスでうごかそうと、オーエスがわにたりなかったしくみまでじぶんでかいた。',
    gap: 0.14,
  },
  {
    id: 's3_04',
    scene: 's3',
    speaker: 'metan',
    text: '本人いわく、ひと晩で書いた千行くらいの小さなプログラム。',
    chunks: ['本人いわく、ひと晩で書いた', '千行くらいの小さなプログラム。'],
    spokenText: 'ほんにんいわく、ひとばんでかいたせんぎょうくらいのちいさなプログラム。',
    gap: 0.24,
  },
  {
    id: 's3_05',
    scene: 's3',
    speaker: 'zunda',
    text: 'ひと晩なのだ！？',
    chunks: ['ひと晩なのだ！？'],
    spokenText: 'ひとばんなのだ！？',
    gap: 0.42,
  },

  // S4: Q. 名前の由来は？ ※見せ場
  {
    id: 's4_01',
    scene: 's4',
    speaker: 'metan',
    text: '名前の由来は、ソナー。',
    chunks: ['名前の由来は、ソナー。'],
    spokenText: 'なまえのゆらいは、ソナー。',
    gap: 0.40,
  },
  {
    id: 's4_02',
    scene: 's4',
    speaker: 'metan',
    text: '音を出して、跳ね返ってくるまでの時間で相手を探る。ping がやってることと同じでしょ？',
    chunks: [
      '音を出して、跳ね返ってくるまでの時間で相手を探る。',
      'ping がやってることと同じでしょ？',
    ],
    spokenText:
      'おとをだして、はねかえってくるまでのじかんであいてをさぐる。ピングがやってることとおなじでしょ？',
    gap: 0.24,
  },
  {
    id: 's4_03',
    scene: 's4',
    speaker: 'zunda',
    text: '……じゃあ、Packet INternet Groper は？',
    chunks: ['……じゃあ、', 'Packet INternet Groper は？'],
    spokenText: 'じゃあ、パケットインターネットグローパーは？',
    gap: 0.24,
  },
  {
    id: 's4_04',
    scene: 's4',
    speaker: 'metan',
    text: '本人は、自分にとってはソナーのたとえで、略語じゃないって書いてるわ。',
    chunks: ['本人は、自分にとってはソナーのたとえで、', '略語じゃないって書いてるわ。'],
    spokenText: 'ほんにんは、じぶんにとってはソナーのたとえで、りゃくごじゃないってかいてるわ。',
    gap: 0.40,
  },

  // S5: Q. じゃあ略語はウソ？
  {
    id: 's5_01',
    scene: 's5',
    speaker: 'zunda',
    text: 'でも、略語で覚えてる人もいっぱいいるのだ。',
    chunks: ['でも、略語で覚えてる人も', 'いっぱいいるのだ。'],
    spokenText: 'でも、りゃくごでおぼえてるひともいっぱいいるのだ。',
    gap: 0.12,
  },
  {
    id: 's5_02',
    scene: 's5',
    speaker: 'metan',
    text: '実際、1991年の用語集 RFC 1208 には「Packet internet groper」って載ってるの。',
    chunks: [
      '実際、1991年の用語集 RFC 1208 には',
      '「Packet internet groper」って載ってるの。',
    ],
    spokenText:
      'じっさい、せんきゅうひゃくきゅうじゅういちねんのようごしゅう、アールエフシー、いちにゼロはち、には、「パケットインターネットグローパー」ってのってるの。',
    gap: 0.16,
  },
  {
    id: 's5_03',
    scene: 's5',
    speaker: 'metan',
    text: 'ミュースも、ミルズがこの言い方を考えたって人づてに聞いた、と書いてて、「二人とも正しいのかも」って。',
    chunks: [
      'ミュースも、ミルズがこの言い方を考えたって',
      '人づてに聞いた、と書いてて、',
      '「二人とも正しいのかも」って。',
    ],
    spokenText:
      'ミュースも、ミルズがこのいいかたをかんがえたってひとづてにきいた、とかいてて、「ふたりともただしいのかも」って。',
    gap: 0.18,
  },
  {
    id: 's5_04',
    scene: 's5',
    speaker: 'zunda',
    text: '大人の対応なのだ。',
    chunks: ['大人の対応なのだ。'],
    spokenText: 'おとなのたいおうなのだ。',
    gap: 0.38,
  },

  // S6: Q. 動詞にもなった？
  {
    id: 's6_01',
    scene: 's6',
    speaker: 'metan',
    text: 'しかも同じ用語集には、こんな一文もあるの。「ping は動詞としても使われる」。',
    chunks: ['しかも同じ用語集には、こんな一文もあるの。', '「ping は動詞としても使われる」。'],
    spokenText:
      'しかもおなじようごしゅうには、こんないちぶんもあるの。「ピングはどうしとしてもつかわれる」。',
    gap: 0.14,
  },
  {
    id: 's6_02',
    scene: 's6',
    speaker: 'metan',
    text: '例文は「ホストXが動いてるか ping して」。',
    chunks: ['例文は「ホストXが動いてるか ping して」。'],
    spokenText: 'れいぶんは、「ホストエックスがうごいてるかピングして」。',
    gap: 0.20,
  },
  {
    id: 's6_03',
    scene: 's6',
    speaker: 'zunda',
    text: 'チャットで「あとで ping するね」って言うのも、それなのだ？',
    chunks: ['チャットで「あとで ping するね」って言うのも、', 'それなのだ？'],
    spokenText: 'チャットで「あとでピングするね」っていうのも、それなのだ？',
    gap: 0.16,
  },
  {
    id: 's6_04',
    scene: 's6',
    speaker: 'metan',
    text: 'ハッカーの用語集 Jargon File には、「相手の注意を引く」って意味まで載ってるわ。',
    chunks: ['ハッカーの用語集 Jargon File には、', '「相手の注意を引く」って意味まで載ってるわ。'],
    spokenText:
      'ハッカーのようごしゅう、ジャーゴンファイルには、「あいてのちゅういをひく」っていみまでのってるわ。',
    gap: 0.42,
  },

  // S7: 締め
  {
    id: 's7_01',
    scene: 's7',
    speaker: 'metan',
    text: 'ミュースが「聞いた中で最高の ping の話」として紹介してるのがこれ。',
    chunks: ['ミュースが「聞いた中で最高の ping の話」', 'として紹介してるのがこれ。'],
    spokenText: 'ミュースが「きいたなかでさいこうのピングのはなし」としてしょうかいしてるのがこれ。',
    gap: 0.14,
  },
  {
    id: 's7_02',
    scene: 's7',
    speaker: 'metan',
    text: 'ある管理者は、ping の結果を音声合成につないで、1秒ごとに「ピン」と言わせた。',
    chunks: ['ある管理者は、ping の結果を音声合成につないで、', '1秒ごとに「ピン」と言わせた。'],
    spokenText:
      'あるかんりしゃは、ピングのけっかをおんせいごうせいにつないで、いちびょうごとに「ピン」といわせた。',
    gap: 0.14,
  },
  {
    id: 's7_03',
    scene: 's7',
    speaker: 'metan',
    text: 'それをオフィスのスピーカーで大音量にして、建物中のケーブルを揺らして回ったの。',
    chunks: ['それをオフィスのスピーカーで大音量にして、', '建物中のケーブルを揺らして回ったの。'],
    spokenText:
      'それをオフィスのスピーカーでだいおんりょうにして、たてものじゅうのケーブルをゆらしてまわったの。',
    gap: 0.16,
  },
  {
    id: 's7_04',
    scene: 's7',
    speaker: 'metan',
    text: '音が止まった場所が、接触の悪いところ。',
    chunks: ['音が止まった場所が、接触の悪いところ。'],
    spokenText: 'おとがとまったばしょが、せっしょくのわるいところ。',
    gap: 0.24,
  },
  {
    id: 's7_05',
    scene: 's7',
    speaker: 'zunda',
    text: '本当にソナーとして使ったのだ！',
    chunks: ['本当にソナーとして使ったのだ！'],
    spokenText: 'ほんとうにソナーとしてつかったのだ！',
    gap: 0.36,
  },
  {
    id: 's7_06',
    scene: 's7',
    speaker: 'metan',
    text: '名前が先、使い方があと。……どこかで聞いた話ね。',
    chunks: ['名前が先、使い方があと。', '……どこかで聞いた話ね。'],
    spokenText: 'なまえがさき、つかいかたがあと。……どこかで、きいたはなしね。',
    gap: 0.26,
  },
  {
    id: 's7_07',
    scene: 's7',
    speaker: 'zunda',
    text: 'ほかにも「実は略語じゃない」言葉、知ってたらコメントで教えてほしいのだ！',
    chunks: ['ほかにも「実は略語じゃない」言葉、', '知ってたらコメントで教えてほしいのだ！'],
    spokenText:
      'ほかにも「じつはりゃくごじゃない」ことば、しってたらコメントでおしえてほしいのだ！',
    gap: 1.2,
  },
];

export type VoiceLine = NarratedLine & {
  scene: SceneId;
  speaker: SpeakerId;
  chunks: readonly string[];
  timing?: SpeechTiming;
};

export interface SubtitleCue {
  id: string;
  scene: SceneId;
  speaker: SpeakerId;
  text: string;
  from: number;
  durationInFrames: number;
}

export interface VoiceBundle {
  plan: DialoguePlan<VoiceLine>;
  subtitles: SubtitleCue[];
  sceneRange: (id: SceneId) => { from: number; durationInFrames: number };
  lineOf: (id: string) => PlannedDialogueLine<VoiceLine>;
}

/**
 * Splits a planned line across its phrase chunks using VOICEVOX exact pause/mora timing
 * when available, falling back to punctuation-weighted character proportions.
 */
export function buildSubtitleCues(plan: DialoguePlan<VoiceLine>, fps: number): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  for (const planned of plan.lines) {
    const chunks = planned.line.chunks;
    const totalFrames = planned.durationInFrames;
    if (chunks.length <= 1) {
      cues.push({
        id: `${planned.id}_0`,
        scene: planned.line.scene,
        speaker: planned.line.speaker,
        text: chunks[0] ?? String(planned.line.text),
        from: planned.from,
        durationInFrames: totalFrames,
      });
      continue;
    }

    const timing = planned.line.timing;
    const weights = chunks.map((chunk) => {
      const pauseBonus = (chunk.match(/[、。！？…]/g)?.length ?? 0) * 2.2;
      return Math.max(4, chunk.length + pauseBonus);
    });
    const weightSum = weights.reduce((a, b) => a + b, 0);

    // Compute chunk start offsets (relative to planned.from), snapping to nearby VOICEVOX pauses
    const starts: number[] = [0];
    let accWeight = 0;
    const speechFrames = timing
      ? Math.min(totalFrames, Math.max(1, Math.round(timing.durationInSeconds * fps)))
      : totalFrames;

    for (let i = 0; i < chunks.length - 1; i++) {
      accWeight += weights[i];
      let targetFrame = Math.round((speechFrames * accWeight) / weightSum);
      if (timing && timing.pauses.length > 0) {
        let bestPauseFrame = targetFrame;
        let bestDist = Infinity;
        for (const p of timing.pauses) {
          const pFrame = Math.round(p.end * fps);
          const dist = Math.abs(pFrame - targetFrame);
          if (dist < bestDist && dist <= Math.round(fps * 0.55) && pFrame > starts[starts.length - 1] + 6) {
            bestDist = dist;
            bestPauseFrame = pFrame;
          }
        }
        targetFrame = bestPauseFrame;
      }
      starts.push(Math.max(starts[starts.length - 1] + 6, Math.min(totalFrames - 4, targetFrame)));
    }

    for (let i = 0; i < chunks.length; i++) {
      const startRel = starts[i];
      const endRel = i === chunks.length - 1 ? totalFrames : starts[i + 1];
      cues.push({
        id: `${planned.id}_${i}`,
        scene: planned.line.scene,
        speaker: planned.line.speaker,
        text: chunks[i],
        from: planned.from + startRel,
        durationInFrames: Math.max(1, endRel - startRel),
      });
    }
  }
  return cues;
}
