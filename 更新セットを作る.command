#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo 'Node.js 20以上が必要です。VS Codeのターミナルで node -v を確認してください。'
  read -r -p 'Enterで閉じる'; exit 1
fi
printf '\n城郭マップ300 v5.8 更新セット作成\n公開リポジトリは変更しません。\n'
read -r -p 'Wi-Fiで接続していますか？ 写真・Wikipediaを取得するなら y、取得せず作るなら n: ' answer
if [ "$answer" = y ] || [ "$answer" = Y ]; then
  node build.mjs
elif [ "$answer" = n ] || [ "$answer" = N ]; then
  node build.mjs --no-wiki
else
  echo '中止しました。'
fi
read -r -p 'Enterで閉じる'
