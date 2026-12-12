# 製作者専用 動画管理ツール

対象: 城郭マップ。公開アプリには管理機能・APIキー・作業データを追加しない。
このツール自体はリポジトリの開発用コードであり、GitHubへの書込権限は既存の権限に従う。
Node.js 20以上とGitが必要。Mac・Windows共通。依存パッケージなし。
既定の作業先はGit管理ディレクトリ内の creator-video。候補・承認・APIレスポンスを公開フォルダに保存しない。
公開データの変更にはローカル書込権限と明示的な apply が必要。自動commit・push・公開なし。

## 1. 全台帳から審査キューを作成

```sh
node tools/creator-video-manager.cjs selftest
node tools/creator-video-manager.cjs queue
```

日本・欧州300名城、追加城郭、城郭・合戦台帳、資料館、文化財、人物を対象にする。
台帳の重複を名称・地域でまとめるが、承認時は安定した地点IDと地域を再確認する。
旧登録は審査済みと数えない。候補、承認済み、個別解説、補足は区別する。

## 2. 候補収集

YouTube Data API v3の利用には製作者自身のAPIキーが必要。環境変数 YOUTUBE_API_KEY を設定する。
キーをコマンド引数・GitHub・HTML・バッチJSONに書かない。

大量収集はチャンネルのアップロード一覧を優先する。
実際のハンドルまたはチャンネルIDをカンマ区切りで指定。以下の引数は説明用の置換欄。

```sh
node tools/creator-video-manager.cjs inventory --channel "@実際のハンドル" --pages 20
node tools/creator-video-manager.cjs discover --limit 20 --offset 0
node tools/creator-video-manager.cjs review
```

inventory は1ページ最大50本、デフォルト20ページ、次ページを保存して再開可能。
複数チャンネルの場合は合計ページ数の上限を使用する。
公開・埋込可能・日本の視聴制限をメタデータで確認。
日本語・タイトル・公開章・地域で候補順位をつけるが、検索結果や日本語メタデータは内容・音声の確定ではない。
古いメタデータは24時間を超えたら再取得する。API制限・通信失敗時は処理を止め、取得済みの結果と失敗理由を保存する。
API上限はプロジェクトごとに異なるため Google Cloud Console で確認する。

review が出力するローカル review.html をブラウザで開く。
対象地点、公開元、分類、役割、時期、章、歴史資料URL、説明根拠、日本語確認を入力して承認バッチをダウンロード。
ページを閉じる前にJSONを書き出す。公開ページには設置しない。

APIなしで手作業の候補を登録する場合:
```sh
node tools/creator-video-manager.cjs template --limit 100
```
出力する manual-template.json に、確認済みの実動画ID・内容・出典を記入し、承認する行の decision を approve にする。
公開元追加は providers に重複しないキー、name、type、rank（0～5）を記入する。
分割人物伝・関連人物・合戦は、人物や事件の役割と動画の対象年・城との関係年が一致することを確認する。
不明な年・人物関係を作らない。合戦・人物・関係施設を個別解説として水増ししない。

## 3. 差分生成・検査・適用

```sh
node tools/creator-video-manager.cjs validate --batch approved-videos.json
node tools/creator-video-manager.cjs build --batch approved-videos.json --version 10.2.65
node tools/creator-video-manager.cjs apply --version 10.2.65 --confirm <buildが表示したSHA256>
```

版番号は実行時の現行版より大きい同一メジャー・マイナーのパッチ版を使用。
不正な承認行が1件でもあればバッチ全体を中止。未承認行は登録しない。
API審査を主張する場合は、ローカル候補台帳のID・地点・取得日時・公開者が一致する必要がある。
build は公開ファイルを変更せず、ステージ・除外一覧・新旧集計・全変更ファイルの前後ハッシュを生成する。
apply は作業コピーの変更・候補の改変を検出し、配信マニフェストと動画回帰検査が失敗した場合に変更ファイルを復元する。
その後 git diff、通常のPR、総合CI・ブラウザ実機検査を実施する。旧記録やオフライン保存データを直接操作しない。

## 確認済みと未確認

V8で20件の純粋ロジック検査に合格。現行10.2.64の全8810台帳行で厳格化後の選別処理を実行し、旧647紐づけ→472紐づけ、旧405候補行→326候補行、8656調査タスクを確認。
家康前編の江戸城・駿府城への混入を除外、人物ページには保持。山中城の小田原征伐を合戦の候補として分類。
新しい管理ツールは検証ブランチに置く。現行の公開版の動画台帳は変更していない。
YouTube API実通信、ブラウザの審査操作、実動画視聴、ローカル適用後の総合CIは未確認。APIキー未提供。
