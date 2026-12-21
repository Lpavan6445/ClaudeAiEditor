#!/bin/bash
# Joins the rendered parts, mixes narration + score (score ducks under the voice), adds film grain
# (heavier from the turn in chapter 5 to the end of chapter 6) and RGB-split on glitches, encodes the final MP4.
set -e
cd "$(dirname "$0")"
OUT="${1:-The AI Wedding - full.mp4}"
ls parts/p*.mp4 | sort | sed "s/^/file '/; s/$/'/; s|file '|file '$PWD/|" > parts/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i parts/list.txt -c copy silent.mp4
read END TURN CALM GL < <(python3 -c "
import json;t=json.load(open('timeline.json'));c=t['cues']
g='+'.join(f'between(t,{s},{s+d})' for s,d,a in t['glitches'])
print(t['end'], c['c5.changes'], [x for x in t['chapters'] if x['id']=='c7'][0]['start'], g)")
ffmpeg -y -loglevel error -i silent.mp4 -i narration.wav -i music.wav -filter_complex "
[1:a]apad,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=1.15,asplit=2[v][vsc];
[2:a]volume=0.42[mq];[mq][vsc]sidechaincompress=threshold=0.012:ratio=8:attack=10:release=300[m];
[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a];
[0:v]noise=alls=4:allf=t,
noise=alls=12:allf=t:enable='between(t,$TURN,$CALM)',
rgbashift=rh=-14:bh=14:gv=4:enable='$GL',
format=yuv420p[v2]" -map "[v2]" -map "[a]" -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -movflags +faststart -t $END "$OUT"
echo "done: $OUT"
