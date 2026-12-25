#!/usr/bin/env bash
# Guarda una carpeta de resultados en la rama evidencias. Uso: publicar.sh <origen> <destino>
set -euo pipefail
origen=$(realpath "$1"); destino=$2; copia=$(mktemp -d)
remoto=$(git remote get-url origin)
auth=$(git config --get http.https://github.com/.extraheader || true)
git init -q -b evidencias "$copia"; cd "$copia"
git remote add origin "$remoto"
[ -n "$auth" ] && git config http.https://github.com/.extraheader "$auth"
git config user.name "github-actions"; git config user.email "actions@users.noreply.github.com"
for intento in 1 2 3; do
  if git fetch -q --depth 1 origin evidencias; then git reset -q --hard FETCH_HEAD; fi
  rm -rf "$destino"; mkdir -p "$destino"; cp -r "$origen"/. "$destino"/
  git add -A; git commit -qm "Resultados de $destino" || exit 0
  git push -q origin HEAD:evidencias && exit 0
  sleep 5
done
exit 1
