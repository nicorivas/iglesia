#!/bin/zsh
cd "$(dirname "$0")"
cat b.js c1.js c2.js d1.js cerca.js boveda.js d2.js > all.mjs && node --check all.mjs || exit 1
{ cat a.html; printf '\n<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>\n<script type="module">\n'; cat all.mjs; printf '</script>\n'; } > iglesia.html
{ printf '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n'; cat iglesia.html; printf '</body></html>'; } > test.html
echo built
