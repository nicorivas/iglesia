#!/bin/zsh
# uso: zsh scripts/capturar.sh URL carpeta — saca las mismas 23 capturas, siempre en el mismo orden.
# Para comparar dos versiones: capturar cada una en su carpeta y correr python3 scripts/comparar.py a b.
URL=$1; OUT=$2; mkdir -p $OUT
ab() { agent-browser --session iglesia "$@"; }
agent-browser --session iglesia --args "--use-gl=angle,--use-angle=metal,--enable-gpu,--ignore-gpu-blocklist" open "$URL" >/dev/null; ab set viewport 1440 860 >/dev/null; sleep 3
ab eval "__iglesia.play(false); __iglesia.a(10); 1" >/dev/null
for t in 5 15 30 40 52 64 78 92 103; do
  ab eval "__iglesia.set($t); __iglesia.auto(); __iglesia.snap(); 1" >/dev/null; sleep 1.2
  ab eval "__iglesia.snap(); 1" >/dev/null; sleep 0.3; ab screenshot $OUT/m_$t.png >/dev/null
done
ab eval "__iglesia.set(40); __iglesia.view(4, 8, 12, 3.0); 1" >/dev/null; sleep 1; ab screenshot $OUT/v_40.png >/dev/null
ab eval "__iglesia.set(99); __iglesia.view(-6, 3, 11, 4.5); 1" >/dev/null; sleep 1; ab screenshot $OUT/v_99.png >/dev/null
ab eval "__iglesia.auto(); 1" >/dev/null
for tau in 3.5 22.5 33.6 40.8; do ab eval "__iglesia.det($tau, false, 'sillar'); __iglesia.snap(); 1" >/dev/null; sleep 1; ab eval "__iglesia.snap(); 1" >/dev/null; sleep 0.3; ab screenshot $OUT/s_$tau.png >/dev/null; done
ab eval "__iglesia.det(null); 1" >/dev/null; sleep 0.5
for tau in 6.5 19 25 37.5; do ab eval "__iglesia.det($tau, false, 'boveda'); __iglesia.snap(); 1" >/dev/null; sleep 3.5; ab eval "__iglesia.snap(); 1" >/dev/null; sleep 0.3; ab screenshot $OUT/b_$tau.png >/dev/null; done
ab eval "__iglesia.det(null); 1" >/dev/null; sleep 0.5
for tau in 3 13 27 40; do ab eval "__iglesia.det($tau, false, 'tejado'); __iglesia.snap(); 1" >/dev/null; sleep 3.5; ab eval "__iglesia.snap(); 1" >/dev/null; sleep 0.3; ab screenshot $OUT/t_$tau.png >/dev/null; done
ab errors
ab close >/dev/null
