# 古代・琉球の台本、城同士の歴史関係、城主年表

2026-12-10。別会話のアプリ統合を妨げない独立制作資料。

## 新規データ

- editorial-batch-ancient-ryukyu-004.json: 大野城・吉野ヶ里・今帰仁城・中城城の4本、24場面、4,635字。古代国家・支配者層・北山王・監守・按司を区別。
- historical-connections.json: 現行data.jsの城IDと参照座標を使う15件、26地点の関係データ。fromId/toIdは関係の端点であり、軍事行動・経路・領土を示さない。yearLabel、caution、sourceCheckedAtを必ず保持。multi-stage-historyは中間地点が未収録の場合、直線移動を描かない。
- lord-tenure-reference.json: 5城93在任期。氏名の重複がある場合もtenureIdで別管理。出典にない年はnull、年代の範囲を自動補完しない。近世城主の一覧を全時代の城主一覧と混同しない。

## 統合時の扱い

既存台本の場面3（歴史・支配主体）には、該当城の関係・年表を対応付ける。古代・琉球の地理は戦国時代の勢力モデルを適用しない。動画では代表的な城主を解説し、全在任期は補足資料として閲覧できるようにする。現在のアプリ本体・公開音声は変更していない。

## 検査

GitHubから再取得した3ファイルをJSONとして解析し、台本の文字数・出典参照・300秒の予定時間の連続性、関係の端点と索引、城主在任期のID・年の順序を確認。結果: {"scripts":4,"scenes":24,"characters":4635,"connections":15,"nodes":26,"tenures":93,"tenuresWithStartYear":68,"tenuresWithEndYear":36,"tenuresWithReading":37,"uniqueUrls":40}。

史実の最終校閲、読みに異同がある人名、未確認の在任年、素材の権利、実音声尺、実機での再生は未確認。
