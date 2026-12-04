#!/bin/bash
# Generate in a temporary directory; never edit the original GitHub repository.
set -u
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1 && [ -f "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
if ! command -v node >/dev/null 2>&1 || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=20?0:1)'; then
  echo 'Node.js 20以上が必要です。VS Codeのターミナルで node -v を確認してください。'
  read -r -p 'Enterで閉じる' unused; exit 1
fi
if ! command -v git >/dev/null || ! command -v zip >/dev/null || ! command -v unzip >/dev/null; then
  echo 'git、zip、unzipが必要です。'; read -r -p 'Enterで閉じる' unused; exit 1
fi
if [ "${1:-full}" = quick ]; then
  echo '写真・Wikipediaの自動収集を省略して、6機能の更新を作成します。'
  args=(--no-wiki)
else
  echo 'Wikipedia・Wikimedia Commonsの情報と写真の候補を収集します。Wi-Fiで実行してください。'
  args=()
fi
if ! node build.mjs "${args[@]}"; then
  echo '更新ファイルの生成に失敗しました。GitHubへのアップロードはしないでください。'
  read -r -p 'Enterで閉じる' unused; exit 1
fi
# Only a fresh, successfully generated ZIP may be extracted for upload.
DEST=$(mktemp -d "$HOME/Downloads/castle-v58-upload.XXXXXX") || exit 1
if ! unzip -q castle-map-300-v5.8-update.zip -d "$DEST"; then
  echo '展開に失敗しました。'; read -r -p 'Enterで閉じる' unused; exit 1
fi
if ! node - "$DEST" <<'NODE'
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=process.argv[2];
const wanted=['app.js','daily-data.js','daily.css','daily.js','index.html','sw.js','version.json'].sort();
const actual=fs.readdirSync(dir).sort();
if(JSON.stringify(actual)!==JSON.stringify(wanted))throw new Error('アップロード用の7ファイルが揃っていません。');
const manifest=fs.readFileSync(path.join(dir,'version.json'));
const m=JSON.parse(manifest);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
if(m.version!=='5.8.0')throw new Error('バージョンが違います。');
for(const n of wanted.filter(n=>!['sw.js','version.json'].includes(n))){const b=fs.readFileSync(path.join(dir,n));if(b.length!==m.assets[n]?.bytes||hash(b)!==m.assets[n]?.sha256)throw new Error(n+' の整合性エラー');}
if(!fs.readFileSync(path.join(dir,'sw.js'),'utf8').includes("const MANIFEST_SHA='"+hash(manifest)+"';"))throw new Error('更新情報の整合性エラー');
console.log('7ファイルの検査に合格しました。');
NODE
then
  echo '検査に失敗したためアップロードを中止してください。'; read -r -p 'Enterで閉じる' unused; exit 1
fi
printf '\nアップロード用フォルダ：%s\n' "$DEST"
printf 'Finderの7ファイルだけをGitHubへドラッグしてください。フォルダそのものは入れないでください。\n'
printf '4つの既存ファイルは上書き、3つの追加ファイルは追加します。Commit changesを押してください。\n'
printf '写真・参考解説の件数と出典は同じキット内の取得結果.jsonで確認してください。\n'
open "$DEST"
open 'https://github.com/azutaku202/castle-map-300/upload/main'
read -r -p 'Enterで閉じる' unused
