# VOICEVOX 全トークスタイル台帳

公式モデル対応表（https://github.com/VOICEVOX/voicevox_vvm/blob/main/README.md ）のトーク欄を取り込み、128スタイルを登録。歌唱用スタイルは対象外。端末日本語音声は実機の音声一覧から自動検出する。

既存10プロフィールのIDと配信URLは互換性維持。追加プロフィールは vv-スタイルID、配信未確認と規約未確認を明示。音源固有の規約を確認し、terms のURLと reviewRequired を更新してから生成する。実際の利用可能なスタイルは起動中のエンジンに対し `node tools/lecture-voice-build.cjs --list-speakers` で照合。音声生成は `VOICE_NARRATOR=vv-1 node tools/lecture-voice-build.cjs OUTPUT 0 8` のように分割実行し、既存公開ツールを用いる。未配信時は端末音声と明示し、特定キャラクターの声と偽らない。
