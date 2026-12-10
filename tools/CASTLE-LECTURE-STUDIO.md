# Castle Lecture Studio

日本100名城の個別講義制作ツール。目標は1城300秒。資料の不足を架空の出来事で埋めない。

- `node tools/castle-lecture-studio.cjs --audit`: 全100城の教材の内容・出典・時間目安を確認。
- `node tools/castle-lecture-studio.cjs --storyboard 51`: 安土城の全場面と地図指示を確認。
- `node tools/castle-lecture-studio.cjs --apply`: seeds と既存講座から再生成。公開前にバージョンと整合性マニフェストを更新。
- `node tools/castle-lecture-studio.cjs --check`: 生成物と入力の一致を検証。
- `node tools/lecture-voice-build.cjs --selftest`: 全162講義の字幕欠落・重複キーを検査。

VOICEVOX:ずんだもん（ノーマル）を通常の解説口調で使用。音声クエリの発音長を見積もり、自然さを損なわない範囲で速度を調整する。FFmpegで音声を圧縮し、実測時間は duration-audit.json に記録。4〜6分の範囲外は要編集として報告し、内容を削ったり無音で水増ししたりしない。地理図には同梱地形を使用。勢力図は1467〜1615年の旧国単位の参考モデルに限定する。

既存の城別資料・講座資料を再利用しているため、新規解説の出典再照合、画像の保存率、発音・実機動作は別途確認が必要。

## 個別の執筆済み原稿との統合

`lecture-support/expanded-scripts.json` に収録した原稿は、生成済み原稿より優先する。`--apply` は音声用本文を一字も削らず、出典・場面・予定尺・絵コンテ指示を保持する。現在の原稿は校閲前の資料であり、図解ラベルは実測縄張り図ではない。追加原稿を入れた場合は `--apply`、`--check`、音声 inventory、version.json と sw.js の整合性再生成を行ってから公開する。実際の再生尺は音声を優先し、無音による水増しはしない。

## 追加台本と図解（10.2.27）

`lecture-support/editorial-batch-*.json` も原稿入力として読み込む。同じ城の異なる台本は黙って上書きせずエラーにする。各城の模式図と字幕連動の強調は `VISUAL_LABELS` で編集する。模式図は実測図ではなく、未確認の写真や絵図を実物として表示しない。原稿だけでは図解を追加できない城は既存の表示を維持する。
