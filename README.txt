城郭マップ300 v5.8.0 追加機能・更新セット作成キット
対象：公開リポジトリの v5.7.0（main）

【Macで使う】
1. iPhoneの城アプリで設定 → 完全バックアップを保存。
2. このZIPをMacで展開。
3. Wi-Fi接続を確認して「更新セットを作る.command」を開く。
   開けない場合はVS Codeのターミナルでこのフォルダを開き、node build.mjs を実行。
   Node.js 20以上、git、zipが必要。写真不要なら node build.mjs --no-wiki。
4. 生成された castle-map-300-v5.8-update.zip を展開。
5. 「取得結果.json」で取得件数・候補写真の出典を確認する。写真・本文・日付候補は人による確認が必要。
6. GitHubの城アプリのリポジトリ（main）で7ファイルを上書きする。
   index.html / app.js / sw.js / version.json / daily.css / daily.js / daily-data.js
   7ファイルは同じコミットで更新する。ほかの既存ファイルは削除しない。
7. GitHub Pagesの反映後、iPhoneで同じURLのアプリを開いて更新確認する。
   v5.8.0とオフライン保存完了を確認し、機内モードでも動くか確認。

手元の元ソースから作成する場合：node build.mjs --source "/path/to/castle-map-300"
元ファイルのサイズ・SHA-256が公開版のmanifestと異なる場合や、バージョンが違う場合は中止する。
元フォルダおよびGitHubは作成処理で変更しない。

【追加内容】
・城手帖：今日の城、4択クイズ（10問・最高記録）、閲覧履歴、城用語辞典、今日は何の日、しおり。
・詳細画面に写真・しおり・Wikipedia参考解説を追加。
・閲覧履歴としおりを完全バックアップ対象に追加。既存の訪問記録キーは変更しない。
・全機能は同梱データと端末内ストレージを使用。アプリ内からWikipedia APIや画像CDNへ自動接続しない。
・写真は320px程度、1枚45KB以下の候補を同梱。取得できないものは表示しない。
・辞典：短い独自解説30語。参照先へのリンク付き（全リンク未個別検証）。
・日付：公式資料で確認した2件を初期収録。Wikipedia本文の1873年以後の明示的な年月日から候補を追加する。旧暦は未対応。全365/366日の網羅は保証しない。
・Wikipedia：城名（日本語、欧州は英語名も候補）と概算座標で照合。原記事の版をリンクし、短縮抜粋の参考情報と表示。画像はCommonsのライセンス情報を取得して利用条件・著作者・原画像のリンクを表示。照合は自動なので誤対応や写真以外の掲載画像の可能性がある。掲載前に出典ページを確認する。
・連続取得失敗時は中断し、取得済み分を保持。キャッシュ wiki-cache.json に保存し、再実行時に再利用する。

【出典・仕様】
https://github.com/azutaku202/castle-map-300/blob/main/index.html （既存公開ソース）
https://www.mediawiki.org/wiki/Extension:PageImages
https://www.mediawiki.org/wiki/API:Imageinfo
https://www.mediawiki.org/wiki/API:Etiquette
https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
https://www.city.himeji.lg.jp/castle/0000007744.html
https://oki-park.jp/shurijo/fukkou/7021

【検証範囲と制限】
コード構文、試験用300城データを使った更新ZIP生成・ハッシュ検証、元ソースの非変更を検査。
実際のGitHubリポジトリへの書き込み権限がないため公開は未実施。
作成環境からGitHub ZIP・Wikimedia画像をダウンロードできなかったため、実データの収集と統合後の実機動作は未検証。ブラウザ実行も環境ポリシーで遮断された。
このZIPは更新生成キットであり、既存アプリへそのまま上書きするファイルではない。
