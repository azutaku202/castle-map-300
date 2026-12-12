# 全国歴史スポット（10.1.29）

文化庁「国指定文化財等データベース」の公開文字・座標データを抽出・加工し、史跡等を収録。出典: https://kunishitei.bunka.go.jp/top/policy （取得用データ: https://github.com/asserchiu/bunkazai-map/blob/main/data/features.geojson、blob 538cd2f2bb3b495354a52f007dc2ed3d3ea5f235）。日本遺産の構成文化財データ（CC BY、取得元 https://github.com/code4fukui/japan-heritage/blob/main/japan-heritage_props_detail.json、blob 41b1df5bbb73e43f67a2bf3b9f5948516dcb135b）も抽出。座標補完・一部古戦場には Wikipedia / Wikidata の座標を使用（https://github.com/rtcode337/travel-log-data/blob/main/tourist/README.md、blob c09271af992a90e966330bae5d53d21e3387487f、CC BY-SA 4.0 / CC0。座標のみ、記事本文・画像は転載しない）。ライセンス: https://creativecommons.org/licenses/by-sa/4.0/ 、https://creativecommons.org/publicdomain/zero/1.0/ 。

新規 5230 件（47 都道府県）。既存 681 件のうち新たに座標を補完 112 件、座標未確認 481 件（候補が複数離れている 0 件を含む）。施設固有の座標を照合できない項目は推定しない。全ての新規項目に個別出典・参考座標を保持。史跡の代表位置は入口、境界、一般公開を保証しない。全国表示では追加史跡のピンを間引き、拡大または検索で確認可能。

分類別: {"building":2575,"person":193,"museum":63,"archaeology":1002,"historic":1161,"town":227,"battle":9}

都道府県別: {"北海道":135,"青森県":45,"岩手県":103,"宮城県":68,"秋田県":58,"福島県":93,"山形県":95,"栃木県":95,"群馬県":130,"埼玉県":64,"茨城県":71,"千葉県":75,"東京都":153,"神奈川県":121,"新潟県":151,"富山県":84,"石川県":112,"福井県":105,"山梨県":113,"長野県":158,"岐阜県":98,"静岡県":96,"愛知県":126,"三重県":74,"滋賀県":142,"大阪府":183,"兵庫県":196,"奈良県":241,"和歌山県":121,"京都府":278,"鳥取県":105,"島根県":121,"岡山県":189,"広島県":115,"山口県":89,"徳島県":86,"香川県":60,"愛媛県":73,"高知県":67,"福岡県":162,"佐賀県":53,"長崎県":92,"熊本県":130,"大分県":96,"宮崎県":52,"鹿児島県":80,"沖縄県":76}

## 10.1.30 追加補完

北海道施設位置情報データベース（北海道オープンデータポータル CC BY、2018年編纂資料）: https://www.harp.lg.jp/opendata/dataset/227.html 、https://koukita.github.io/hokkaido_od_geodatabase/ 。同一施設名・同市町村の候補を照合し、位置の不一致があるものを除外。古い位置資料であり、移転や休館は未確認。

jp-municipal-heritage (kazuki-netizen), CC BY 4.0: https://github.com/kazuki-netizen/jp-municipal-heritage ／ https://creativecommons.org/licenses/by/4.0/ 。各自治体の原出典も保持。8府県（岐阜、愛知、長野、滋賀、京都、熊本、宮城、埼玉）を参照。住所ジオコードの代表点のみ採用し、市町村中心点を除外。指定日は出来事の日ではない。新規 268 件、既存史跡の自治体情報補完 5 件。既存施設の位置補完 54 件、残り 427 件。古戦場と宿場の本陣を分類上区別。

追加分類 {"historic":36,"person":85,"archaeology":119,"battle":6,"building":15,"town":7}。

## 10.1.31 全国城郭・古戦場ディレクトリ

47都道府県の自治体指定文化財データ（jp-municipal-heritage, kazuki-netizen, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ 、取得コミット https://github.com/kazuki-netizen/jp-municipal-heritage/commit/2303e533b4bf96d6e26d0fed7d68849e12c4be7d）から城館・陣屋・砦等および古戦場を名称・分類で抽出。文化庁の既存史跡記録を城郭側に移行し、一部は既存のWikipedia/Wikidata由来の公開座標データ（上記 travel-log-data、CC BY-SA 4.0 / CC0）から追加。原資料・加工データのリンクを保持。名称分類は個別の沿革を保証しない。町中心点・複数異なる文化財に共通するジオコードは除外し、位置未確認のまま検索・訪問記録に登録。住所ジオコードは参考位置であり、遺構の中心・入口ではない。

城郭追加 1459件（参考座標 440、位置未確認 1019）、古戦場追加 40件（参考座標 8、位置未確認 32）。既存の詳細調査済み城郭のデータ・訪問IDは保持。全ての現存・消滅城館を網羅したものではない。

## 10.2.70 著名な古戦場・政変・事件跡の補完（2026-12-12）

新規 49 件（代表座標あり 6、位置未確認 43）、既存 ID を保持した検索語・史跡情報補完 11 件。古戦場は battle、政治事件・記念碑は historic として収録し、事件名・関係人物・時代・所在地・個別出典を記録。戦場の範囲と現代の代表地点・碑は区別。位置不明の地点は町中心や推測値で補わない。各地点の公開状況・現地交通は個別確認が必要。

公式文化財・自治体・公式観光案内を優先し、一部は全国風景ガイド（https://view.ash.jp/inf/siro_kosen?f=l）または史跡・古戦場データベース（https://hosp.jp/japan-historic-sites/）を参考に、独自の短い説明を作成。既存の座標補完元（https://github.com/rtcode337/travel-log-data/blob/main/tourist/README.md、CC BY-SA 4.0 / CC0）から施設固有の代表座標のみ再利用。馬防柵は愛知県公表座標（https://www.pref.aichi.jp/shinshiroshitara/nature/geo/data/1-10_landform.html）。出典は各データに保持する。

## 10.2.74 京都・関ヶ原の史跡座標補完

前回49件のうち16件に公開資料の座標を補完し、新規20件を追加。今回シリーズ合計69件（代表位置あり42件、位置未確認27件）。寺田屋の既存登録にも石標座標を補完。京都市いしぶみデータベース（https://www2.city.kyoto.lg.jp/somu/rekishi/fm/ishibumi/）の世界測地系を十進度に換算。関ヶ原位置情報リスト2013年度（株式会社CCL 大垣支社、https://linkdata.org/work/rdf1s884i/SekigaharaLocationData.html 、CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ ）の所在地・代表座標を再利用。説明は独自に記述し、古戦場・記念碑・伝承地を区別。未確認位置に推定ピンを置かない。既存ID・訪問記録は維持。

## 10.2.76 戦国時代の史跡拡充

17都県で新規58件（古戦場・陣跡25件、寺社・供養碑・事件関連33件）、既存2件（石田堤・本證寺）の関連情報を補完。今回シリーズ合計127件（座標あり49件、位置未確認78件）。長野市川中島の戦い総合サイト、名古屋市緑区、長久手市・観光協会・古戦場記念館、各自治体文化財台帳・公式観光案内を各地点の個別出典として保持。高城川・根白坂は木城町の地図指定座標、木崎原はえびの市の地図代表座標を使用。その他の代表座標は従来の公開データ（https://github.com/rtcode337/travel-log-data/blob/main/tourist/README.md、CC BY-SA 4.0 / CC0）により施設固有の値を採用。位置未確認地点に推定ピンは置かず名称・所在地検索で利用。城攻めの跡、伝承地、後世の供養碑、現代の公園を区別し、既存IDは変更しない。公開状況・見学経路は未個別確認。
