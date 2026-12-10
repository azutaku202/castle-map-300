# Castle Lecture Studio

日本100名城の個別講義制作ツール。目標は1城300秒。資料の不足を架空の出来事で埋めない。

- `node tools/castle-lecture-studio.cjs --audit`: 全100城の教材の内容・出典・時間目安を確認。
- `node tools/castle-lecture-studio.cjs --storyboard 51`: 安土城の全場面と地図指示を確認。
- `node tools/castle-lecture-studio.cjs --apply`: seeds と既存講座から再生成。公開前にバージョンと整合性マニフェストを更新。
- `node tools/castle-lecture-studio.cjs --check`: 生成物と入力の一致を検証。
- `node tools/lecture-voice-build.cjs --selftest`: 全162講義の字幕欠落・重複キーを検査。

VOICEVOX:ずんだもん（ノーマル）を通常の解説口調で使用。音声クエリの発音長を見積もり、自然さを損なわない範囲で速度を調整する。FFmpegで音声を圧縮し、実測時間は duration-audit.json に記録。4〜6分の範囲外は要編集として報告し、内容を削ったり無音で水増ししたりしない。地理図には同梱地形を使用。勢力図は1467〜1615年の旧国単位の参考モデルに限定する。

既存の城別資料・講座資料を再利用しているため、新規解説の出典再照合、画像の保存率、発音・実機動作は別途確認が必要。
