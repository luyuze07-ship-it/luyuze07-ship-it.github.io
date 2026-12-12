#!/bin/zsh
set -e
trap 'if [[ -t 0 ]]; then read -r "?按回车键关闭窗口…"; fi' EXIT
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v npm >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 20 ? 1 : 0)'; then
  echo "请先安装 Node.js 20 或更高版本（含 npm），再双击此文件。"
  exit 1
fi
if [[ ! -f node_modules/.package-lock.json || package-lock.json -nt node_modules/.package-lock.json ]]; then
  echo "正在安装站点依赖，请保持网络连接…"
  npm ci
fi
OPEN_BROWSER=1 npm run dev
