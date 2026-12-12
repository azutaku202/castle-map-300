# Related videos — candidate 10.2.64

Source revision: 2b085b0031dcc41c94fc8b3a66027fe5406d2fc0. Do not release before review. A shared registry of 170 video IDs and a per-record assignment ledger covers all 8810 raw rows (including overlaps and the person index). 199 rows have evidence-based matches (320 assignments); 8611 rows have no external match. The unmatched count is not completion. No unrelated general lecture is used to fill a missing match; the previous internal material remains available. Match reasons include site/related facility, founder, recorded castle owner, named person, and a documented conflict. Ambiguous same-name places are rejected by geography. Video title/URL evidence uses the publisher pages or catalogue; individual playback, embeddability and final manual historical review remain untested. The registry does not yet include a sufficient European video corpus. No automatic scraping, media download, or network request until play. 

Run node related-videos-regression.cjs, existing UI regression tests (update intended 4-tab navigation assertions separately), and actual iOS/desktop playback before publishing. See related-videos-assignments.json and related-videos-report.json. Do not count source search links or shared period summaries as individually assigned videos.


## Visible live visit information (candidate only)
The detail-screen safety hook mounts a live visit panel. It requests the existing official bear feed and, where network policy permits, the license-attributed Japan Wildlife Sightings dataset; checks recent reports within 5 km; and never infers safety from missing reports. The official information pack prefers a fresh manifest/shard on visible demand and OSM supplies clearly labeled, exact-name, nearby opening_hours/fee/charge candidates with source and timestamp. No secret API key; no automatic claim of holiday closures or price eligibility; no publication. Nine pure data-matching checks executed in JS, all changed JS parsed and hashes updated. Browser and network tests remain required; video completeness is still pending.

Video supplement: 20 publisher-listed videos added; name/region match or individual person match only. 215 / 8810 rows, 352 assignments. 8595 unmatched. 9 targeted checks passed; actual playback unverified. --release intentionally blocks incomplete release.

## 日本語優先の移行
日本語で公開された動画を優先し、埋め込みの日本語UI・字幕言語設定を指定する。会津若松城・山形城の個別解説を追加。欧州の13城は公開された章の開始・終了時刻に限定し、概要紹介だけの項目を専用教材として数えない。全8,810行のうち候補232行（うち概要章のみ13行、専用動画候補219行）、未完成8,591行。related-videos-review-queue.json は地域・名称ごとに重複を整理した8,437調査タスク。検索語だけでは完成扱いにしない。公開時間・休館日・通貨表記は日本語化し、複雑な地図ルールは原文を併記する。動画音声・字幕・通信の実機確認は未実施。

## 日本語動画の追加（南部・四国・九州）
岩手県公式掲載の南部三日月城巡り11本、根室市教育委員会2本、近鉄公式の城郭解説1本、日本語の地域別歴史散歩5本を登録。公開元リンク・動画説明で個別地点と章を照合した。末尾章は終了時刻不明なら開始位置のみ指定。213動画・421紐づけ、261行（個別動画候補228行、章のみ33行）。未完成8582行、重複整理8428タスク。追加照合13件合格。実再生検証は未完了。公開しない。

## 日本語動画追加（大学・自治体・城郭解説・広島の史跡）
38本追加。茨城大学図書館、水戸市教育委員会、多賀城市、二本松市観光連盟、日本遺産ポータル、資料館、城郭解説チャンネル等の公開リンク・動画目次を照合。動画251本、289行（個別動画候補250行、概要区間のみ39行）、466紐づけ。個別動画候補未整備8560行、調査タスク8406。照合検査17件を実施。直接動画ページにアクセスできない候補もあり、実再生・内容の最終検証は未完了。公開しない。

## 100項目以上の追加照合
新規116台帳行（名称・地域の重複除外後も116）、動画候補29本追加。計280本・405行・647紐づけ。概要章のみ53行、非章形式の関連動画あり352行（専用動画とは限らない）。構成文化財には城郭全体の解説、人物には明示的な城主・築城者・関係人物欄を根拠として関連づける。8項目の個別照合検査に合格。実再生・公開前総合検査は未実施。未登録8405行。公開保留。

## 10.2.64 段階公開の準備
全項目完了ではない段階更新として、既存教材・旧キャッシュの保護を維持。復旧版で意図的に旧キャッシュを保持する仕様を回帰検査に明記し、メニュー・詳細画面の現行仕様と検査を一致させる。標準回帰検査に関連動画台帳、実際の配信ハッシュ、熊・施設データの照合を追加。全件・実再生完了の厳格な --release 検査は維持する。通常の段階公開もCI確認を要する。

段階更新は10.2.64としてmainに反映。従来64ファイル上限の更新画面では69ファイルの公開版を読み込めないため、旧版からはrecover.htmlの復旧経路を用いる。10.2.63以降の更新画面と復旧ページは256ファイル上限で、追加ファイルにも個別ハッシュが必要。学習室はメニュー内の保存済み歴史資料から選択できる。これらの実際の仕様を回帰検査に反映する。

## 10.2.80 公開元の制限
YouTube高校・徳永サトシと自治体・公的施設公式動画に限定。未指定または公式投稿元未確認の59本を現行レジストリから除外し、つくば市・丹波市・嘉麻市の公式ページ掲載7本を追加。城攻め・攻略戦優先を維持し、次いで行政公式を優先する。鳥取市・三島市公式動画と江戸城公的機関映像リンクを維持。投稿元未確認の自動候補は表示しない。全動画の実再生と旧公式投稿元の再確認は未実施。
