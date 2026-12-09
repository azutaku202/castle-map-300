# 歴史勢力地図・データ出典

## 令制国境界（データのみ）
- https://github.com/Jasonin2099/ryoseikoku-map/blob/62c44155ac450b894928aa58e4b9cdabaac32514/data/map.json
- 元データ：みるラボ 令制国ポリゴン https://miru-lab.jp/contents/ryoseikoku-map 、CODH 『幕末期近世村領域データセット』 https://geoshape.ex.nii.ac.jp/av/ （本田謙一氏のデータを加工）、農林水産省2015年農業集落境界データ。
- CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/ 。JSON内の SVG パスを抽出して格納。北海道・琉球の外形はNatural Earth PD。近似境界。

## 勢力参考モデル（別個のデータのみ）
- https://github.com/ikdsk/sengoku-map/blob/8eacf350aa644ebb6442d093f5942bc58a343d47/data/snapshots.js
- AGPL-3.0 の参考データを抽出し、国名識別子・名称・時系列を JSON に変換。上流のプログラムコードは組み込んでいない。参考モデルデータの原典と変更後JSONを公開し、同データのライセンスは POWER-MODEL-LICENSE.txt に記載。
- 各変更年以降の状態を保持する編集モデル。直轄領を再現しない。1600年以降の徳川系は東軍系の概括。史実の確定・全国の年ごとの実測ではない。
- 修正：尾張、美濃、越前、加賀、薩摩、大隅、日向、土佐の時期、陸奥・出羽・信濃・近江・伊予の全域帰属を不明扱いに変更。越後・佐渡・常陸・甲斐・備前・阿波等の大まかな政権交代を補正。すべてを一次史料で確認したものではない。
- 尾張・美濃： 愛知県図書館／美濃加茂市民ミュージアム ／ https://www.aichi-pref-library.jp/s005/about/area/010/050/20250316174437.html ／ https://www.forest.minokamo.gifu.jp/m_dictionary/details.cfm?id=510&indekkusu=5
- 越前・加賀： 国土交通省 福井河川国道事務所 ／ https://www.kkr.mlit.go.jp/fukui/kasen/siryou/hen1/1syou4/2tyusei3_2.html
- 薩摩・大隅・日向： 鹿児島県歴史・美術センター黎明館 ／ https://www.pref.kagoshima.jp/reimeikan/josetsu/theme/chusei/sanshu/index.html
- 土佐・四国： 高知市・高知県立歴史民俗資料館 ／ https://www.city.kochi.kochi.jp/site/kanko/motochika.html ／ https://kochi-rekimin.jp/exhibits/112.html

## 江戸期の特定年代資料
- 1664年：Berman, Lex, 2017, Japan Tokugawa GIS, https://doi.org/10.7910/DVN/2CVTR0 （CC0）。元のArcGIS提供サービスへの任意のオンライン取得。
- 1862年頃：iao, 2025, Edo Domains, https://doi.org/10.5281/zenodo.17139791 。公開サンプル図の任意表示のみ。原データの再配布なし。
- 1868年頃：CODH 『幕末期近世村領域データセット』 https://geoshape.ex.nii.ac.jp/av/ （CC BY-SA 4.0）。
- Yale Digital Tokugawa Lab は全国の村単位・江戸期全期間の変遷図を研究中。https://macmillan.yale.edu/dtl/digital-tokugawa-lab-japanese 。欠測年には他年の領域を流用しない。
