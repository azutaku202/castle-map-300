# 全国歴史スポット（10.1.29）

文化庁「国指定文化財等データベース」の公開文字・座標データを抽出・加工し、史跡等を収録。出典: https://kunishitei.bunka.go.jp/top/policy （取得用データ: https://github.com/asserchiu/bunkazai-map/blob/main/data/features.geojson、blob 538cd2f2bb3b495354a52f007dc2ed3d3ea5f235）。日本遺産の構成文化財データ（CC BY、取得元 https://github.com/code4fukui/japan-heritage/blob/main/japan-heritage_props_detail.json、blob 41b1df5bbb73e43f67a2bf3b9f5948516dcb135b）も抽出。座標補完・一部古戦場には Wikipedia / Wikidata の座標を使用（https://github.com/rtcode337/travel-log-data/blob/main/tourist/README.md、blob c09271af992a90e966330bae5d53d21e3387487f、CC BY-SA 4.0 / CC0。座標のみ、記事本文・画像は転載しない）。ライセンス: https://creativecommons.org/licenses/by-sa/4.0/ 、https://creativecommons.org/publicdomain/zero/1.0/ 。

新規 5230 件（47 都道府県）。既存 681 件のうち新たに座標を補完 112 件、座標未確認 481 件（候補が複数離れている 0 件を含む）。施設固有の座標を照合できない項目は推定しない。全ての新規項目に個別出典・参考座標を保持。史跡の代表位置は入口、境界、一般公開を保証しない。全国表示では追加史跡のピンを間引き、拡大または検索で確認可能。

分類別: {"building":2575,"person":193,"museum":63,"archaeology":1002,"historic":1161,"town":227,"battle":9}

都道府県別: {"北海道":135,"青森県":45,"岩手県":103,"宮城県":68,"秋田県":58,"福島県":93,"山形県":95,"栃木県":95,"群馬県":130,"埼玉県":64,"茨城県":71,"千葉県":75,"東京都":153,"神奈川県":121,"新潟県":151,"富山県":84,"石川県":112,"福井県":105,"山梨県":113,"長野県":158,"岐阜県":98,"静岡県":96,"愛知県":126,"三重県":74,"滋賀県":142,"大阪府":183,"兵庫県":196,"奈良県":241,"和歌山県":121,"京都府":278,"鳥取県":105,"島根県":121,"岡山県":189,"広島県":115,"山口県":89,"徳島県":86,"香川県":60,"愛媛県":73,"高知県":67,"福岡県":162,"佐賀県":53,"長崎県":92,"熊本県":130,"大分県":96,"宮崎県":52,"鹿児島県":80,"沖縄県":76}

## 10.1.30 追加補完

北海道施設位置情報データベース（北海道オープンデータポータル CC BY、2018年編纂資料）: https://www.harp.lg.jp/opendata/dataset/227.html 、https://koukita.github.io/hokkaido_od_geodatabase/ 。同一施設名・同市町村の候補を照合し、位置の不一致があるものを除外。古い位置資料であり、移転や休館は未確認。

jp-municipal-heritage (kazuki-netizen), CC BY 4.0: https://github.com/kazuki-netizen/jp-municipal-heritage ／ https://creativecommons.org/licenses/by/4.0/ 。各自治体の原出典も保持。8府県（岐阜、愛知、長野、滋賀、京都、熊本、宮城、埼玉）を参照。住所ジオコードの代表点のみ採用し、市町村中心点を除外。指定日は出来事の日ではない。新規 268 件、既存史跡の自治体情報補完 5 件。既存施設の位置補完 54 件、残り 427 件。古戦場と宿場の本陣を分類上区別。

追加分類 {"historic":36,"person":85,"archaeology":119,"battle":6,"building":15,"town":7}。
