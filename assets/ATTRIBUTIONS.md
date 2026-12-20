# Assets & Attributions

このプロジェクトで使用している音声・音楽・フォント・参考資料のライセンスおよび出典一覧です。

## BGM（背景音楽）

| ファイル | タイトル | 制作・出典 | ライセンス / 備考 |
| --- | --- | --- | --- |
| `assets/Aha!.mp3` | Aha! | Suno v6-mini（シリーズ共通 BGM） | 投稿者所有の生成音源 |

## 音声合成（ナレーション）

| 話者 | キャラクター / スタイル | エンジン | クレジット表記（必須） |
| --- | --- | --- | --- |
| 解説（metan） | 四国めたん（ノーマル, styleId: 2） | VOICEVOX | `VOICEVOX:四国めたん` |
| 聞き手（zunda） | ずんだもん（ノーマル, styleId: 3） | VOICEVOX | `VOICEVOX:ずんだもん` |

- 音声ファイルは実行時にローカルの VOICEVOX Engine により `.celesta/voices/` へキャッシュ生成されます（Git 管理外）。
- 利用規約: https://voicevox.hiroshiba.jp/term/

## 効果音（SE）

- `@celesta-plugin/score` によるプロシージャル合成音声（外部音源ファイル不使用、実行時に `.celesta/score/` へ生成）。

## フォント

| ファミリー | ファイル | 著作権者 | ライセンス | ライセンスファイル |
| --- | --- | --- | --- | --- |
| IBM Plex Mono | `fonts/IBMPlexMono-Regular.ttf`, `SemiBold.ttf`, `Bold.ttf` | Copyright © 2017 IBM Corp. | SIL Open Font License 1.1 | `fonts/IBMPlexMono-OFL.txt` |
| IBM Plex Serif | `fonts/IBMPlexSerif-Regular.ttf`, `Bold.ttf`, `Italic.ttf` | Copyright © 2020 IBM Corp. | SIL Open Font License 1.1 | `fonts/IBMPlexSerif-OFL.txt` |
| Dancing Script | `fonts/DancingScript-SemiBold.ttf`, `Bold.ttf` | Copyright 2019 The Dancing Script Project Authors (Impallari Type) | SIL Open Font License 1.1 | `fonts/DancingScript-OFL.txt` |
| Noto Sans JP (Noto Sans CJK JP) | `fonts/NotoSansJP-Medium.otf`, `Bold.otf`, `Black.otf` | Copyright 2014–2023 The Noto Project Authors (Google / Adobe) | SIL Open Font License 1.1 | `fonts/NotoSansJP-OFL.txt` |
| Inter | `fonts/Inter-Regular.woff2` | Copyright 2020 The Inter Project Authors | SIL Open Font License 1.1 | `fonts/OFL.txt` |

## 映像内グラフィック・背景画像

| ファイル | 内容 | 制作・出典 | 備考 |
| --- | --- | --- | --- |
| `assets/desk-1983.jpg` | 1983 年端末室・作業机の真上背景テクスチャ | AI 生成画像（Nano Banana） | 演出用背景イメージ（動画内クレジット表記あり） |
| `assets/drafting-1983.jpg` | 1983 年ネットワーク研究室・製図台の真上背景テクスチャ | AI 生成画像（Nano Banana） | 演出用背景イメージ（動画内クレジット表記あり） |
| `assets/terminal.jpg` | ブラウン管端末とキーボード | OpenAI 画像生成 | 演出用イメージ |
| `assets/lab.jpg` | 夜の研究室 | OpenAI 画像生成 | 演出用イメージ |
| `assets/ocean.jpg` | 潜水艦と岩壁 | OpenAI 画像生成 | 演出用イメージ |
| `assets/speaker.jpg` | オフィスのスピーカー | OpenAI 画像生成 | 演出用イメージ |
| `assets/wire.jpg` | 同軸ケーブルとコネクタ | OpenAI 画像生成 | 演出用イメージ |

- [生成時のプロンプト](IMAGE_PROMPTS.md)
- 端末内の表示、パケットの図解、連続用紙と疑似コード、ソナーの波紋、チャット、音の波形、資料の再組版は Celesta で描画した。数値・コード・機器の外観は説明用のイメージ。

## 一次資料・参考資料（動画内引用・出典表記）

1. Mike Muuss, *The Story of the PING Program* (US Army Research Laboratory)  
   https://ftp.arl.army.mil/~mike/ping.html
2. J. Postel, *RFC 792: Internet Control Message Protocol* (September 1981)  
   https://www.rfc-editor.org/rfc/rfc792.txt
3. O. Jacobsen, D. Lynch, *RFC 1208: A Glossary of Networking Terms* (March 1991)  
   https://www.rfc-editor.org/rfc/rfc1208.txt
4. *The Jargon File — “ping”*  
   https://techfak.uni-bielefeld.de/~joern/jargon/ping.HTML
   第3義の英語表記は [The Jargon File 2.9.10（1992年版）](https://www.gutenberg.org/cache/epub/38/pg38-images.html) を参照。
