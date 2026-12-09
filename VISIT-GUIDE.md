# 現地訪問ガイド
9項目を城・追加城郭・史跡・資料館に共通表示する。既存の個別資料を再利用し、出典付き／参考・一部確認／準備の目安／未確認／対象外を区別。直線距離を徒歩時間に換算しない。駅からの全所要時間と途中区間、現地見学時間を分ける。立入制限の記載がないことを公開許可とみなさない。装備は地形からの一般的な目安と個別資料を区別。教科書の語句は史料に実際にある語から抽出する（特定教科書への掲載は未確認）。

## 個別資料の追記
既存の guide-data.js の地点IDごとの `visitGuide`、research.js の同項目、または施設レコードの `visitGuide` に、各項目ID（remains, station, access, duration, restricted, equipment, place, stamp, school）をキーとして {value, status, source, checked, note?, validUntil?, sources?} を収録できる。日付は YYYY-MM-DD、source は HTTPS、status は sourced/reference/guidance/not_applicable。期限切れの値は自動採用しない。restricted は対象外にできない。

表示の追加は全件個別調査の完了を意味しない。明示的な個別資料がない項目は未確認とし、公式調査リンクから補完する。保存済みアプリでは外部検索以外はオフライン動作する。確認用: node visit-guide-regression.cjs。

## 全件監査・追加調査用のツール
`node visit-guide-audit.cjs research-work` で、全登録地点・9項目の監査JSON、表計算ソフトで開けるCSV、調査候補キューを生成する。調査キューは立入条件・交通・見学時間等を優先し、既存資料のURLと検索語を保持する。ネットワーク接続・既存データの更新は行わない。表示の実装と個別調査の完了を区別する。
