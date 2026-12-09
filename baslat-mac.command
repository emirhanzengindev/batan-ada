#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo "Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kur."; read -p "Enter'a bas..."; exit 1; fi
[ -d node_modules ] || { echo "Ilk kurulum yapiliyor..."; npm install; }
TT=$(cat kullanici.txt 2>/dev/null)
if [ -z "$TT" ]; then read -p "TikTok kullanici adini yaz (@ olmadan): " TT; echo "$TT" > kullanici.txt; fi
echo "Kullanici: $TT  (degistirmek icin kullanici.txt dosyasini sil). Bu pencereyi yayin bitene kadar kapatma."
(sleep 2; open "http://localhost:3000/?live&overlay") &
node server.js "$TT"
