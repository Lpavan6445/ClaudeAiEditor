#!/bin/bash
# Joins the rendered parts, mixes narration + score (score ducks under the voice), light film grain, final MP4.
set -e
cd "$(dirname "$0")"
OUT="${1:-Not Ours - Mexico vs SpaceX.mp4}"
ls parts/p*.mp4 | sort | sed "s|^|file '$PWD/|; s|$|'|" > parts/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts/list.txt -c copy silent.mp4
END=$(python3 -c "import json;print(json.load(open('timeline.json'))['end'])")
ffmpeg -y -loglevel error -i silent.mp4 -i narration.wav -i music.wav -filter_complex "
[1:a]apad,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=1.15,asplit=2[v][vsc];
[2:a]volume=0.40[mq];[mq][vsc]sidechaincompress=threshold=0.012:ratio=8:attack=10:release=300[m];
[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a];
[0:v]noise=alls=3:allf=t,format=yuv420p[v2]" -map "[v2]" -map "[a]" -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -movflags +faststart -t $END "$OUT"
echo "done: $OUT"
