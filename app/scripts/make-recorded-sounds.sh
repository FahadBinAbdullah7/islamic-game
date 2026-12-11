#!/bin/bash
# Turn the CC0 recordings into small, seamless, mono AAC loops and step one-shots.
set -e
IN=/private/tmp/claude-501/s/969451680271/scratchpad/dl
OUT="/Users/cm/Downloads/game plan/app/assets/sounds"
TMP=/private/tmp/claude-501/s/969451680271/scratchpad/snd; mkdir -p $TMP
enc() { ffmpeg -v error -y -i "$1" -ac 1 -ar 44100 -c:a aac -b:a 80k "$2"; }
# loop: take LEN seconds from START, crossfade the tail into the head (C seconds)
loop() { # in out start len xfade [extra filter]
  local L=$4 C=$5 F=${6:-anull}
  ffmpeg -v error -y -ss $3 -t $L -i "$1" -filter_complex \
   "[0]aformat=channel_layouts=mono,$F,asplit[x][y];[x]atrim=0:$(echo "$L-$C"|bc),asetpts=PTS-STARTPTS,afade=t=in:d=$C[a];[y]atrim=$(echo "$L-$C"|bc):$L,asetpts=PTS-STARTPTS,afade=t=out:d=$C[b];[a][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-20:TP=-2" \
   -ar 44100 $TMP/l.wav
  enc $TMP/l.wav "$2"
}
A=$IN/amb
# Fajr: fire crackle over the deep synthesized lava rumble
loop "$A/fire.wav" $TMP/fire.m4a 5 24 2
ffmpeg -v error -y -i $TMP/fire.m4a -stream_loop -1 -i "$OUT/lava.wav" -filter_complex "[1]lowpass=f=180,volume=1.6[r];[0][r]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-19:TP=-2" -ar 44100 $TMP/lava.wav
enc $TMP/lava.wav "$OUT/amb_lava.m4a"
# Asr: rain with breaking waves underneath
loop "$A/amb_rain_loop_1.wav" $TMP/rain.wav.m4a 2 24 2
ffmpeg -v error -y -stream_loop -1 -i "$A/wave_01_cc0-18363__jasinski__alkaibeach.flac" -t 24 -ac 1 -ar 44100 $TMP/w.wav
ffmpeg -v error -y -i $TMP/rain.wav.m4a -i $TMP/w.wav -filter_complex "[1]volume=0.8[w];[0][w]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-20:TP=-2" -ar 44100 $TMP/storm.wav
loop $TMP/storm.wav "$OUT/amb_storm.m4a" 0 24 2.5
# Dhuhr: wind on the heights
loop "$A/park_ambience_wind.wav" "$OUT/amb_wind.m4a" 20 26 3
# footsteps: stone as recorded, wood = stone darkened and lowered, soft = sand
st=$IN/steps/Fantozzi-footsteps/ogg
i=1; for f in StoneL1 StoneR2 StoneL3; do
  ffmpeg -v error -y -i $st/Fantozzi-$f.ogg -af "silenceremove=start_periods=1:start_threshold=-45dB,afade=t=out:st=0.35:d=0.15,atrim=0:0.5,loudnorm=I=-14:TP=-1" -ac 1 -ar 44100 -c:a aac -b:a 96k "$OUT/step_stone_$i.m4a"
  ffmpeg -v error -y -i $st/Fantozzi-$f.ogg -af "silenceremove=start_periods=1:start_threshold=-45dB,asetrate=44100*0.78,aresample=44100,lowpass=f=1400,equalizer=f=160:t=q:w=1:g=6,afade=t=out:st=0.4:d=0.15,atrim=0:0.55,loudnorm=I=-14:TP=-1" -ac 1 -c:a aac -b:a 96k "$OUT/step_wood_$i.m4a"
  i=$((i+1))
done
i=1; for f in SandL1 SandR2 SandL3; do
  ffmpeg -v error -y -i $st/Fantozzi-$f.ogg -af "silenceremove=start_periods=1:start_threshold=-45dB,afade=t=out:st=0.35:d=0.15,atrim=0:0.5,loudnorm=I=-16:TP=-1" -ac 1 -ar 44100 -c:a aac -b:a 96k "$OUT/step_soft_$i.m4a"
  i=$((i+1))
done
echo base done
