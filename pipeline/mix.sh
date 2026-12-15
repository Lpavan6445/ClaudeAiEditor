#!/usr/bin/env bash
# Mix voice + sidechain-ducked music + SFX at Instagram loudness, then mux with the video.
set -euo pipefail
OUT="$1"
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "[0:a]asplit=2[v][sc];[1:a]volume=-11dB[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=450:makeup=1[md];[2:a]volume=-6dB[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.0:LRA=9,aresample=48000[o]" -map "[o]" -c:a pcm_s16le mix.wav
ffmpeg -v error -y -i voice.wav -i sfx.wav -filter_complex "[1:a]volume=-6dB[s];[0:a][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.0,aresample=48000[o]" -map "[o]" -c:a pcm_s16le mix_nomusic.wav
for m in mix:reel mix_nomusic:reel_no_music; do
  ffmpeg -v error -y -i video_only.mp4 -i ${m%%:*}.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$OUT/${m##*:}.mp4"
done
echo "Done: $OUT/reel.mp4 and $OUT/reel_no_music.mp4"
