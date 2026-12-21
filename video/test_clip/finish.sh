#!/bin/bash
# Mixes voice + score (score ducks under the voice), adds film grain and RGB-split glitches, encodes the final MP4.
set -e
cd "$(dirname "$0")"
VOICE=${1:-assets/voice_v3_tight.wav}
LEADMS=$(python3 -c "import json;print(int(json.load(open('timeline.json'))['lead']*1000))")
LATER=$(python3 -c "import json;print(json.load(open('timeline.json'))['cues']['later'])")
GL=$(python3 -c "import json;g=json.load(open('timeline.json'))['glitches'];print('+'.join(f'between(t,{s},{s+d})' for s,d,a in g))")
ffmpeg -y -loglevel error -i silent.mp4 -i "$VOICE" -i music.wav -filter_complex "
[1:a]adelay=${LEADMS}|${LEADMS},apad,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=1.15,asplit=2[v][vsc];
[2:a]volume=0.42[mq];[mq][vsc]sidechaincompress=threshold=0.012:ratio=8:attack=10:release=300[m];
[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a];
[0:v]noise=alls=4:allf=t,
noise=alls=14:allf=t:enable='gte(t,$LATER)',
rgbashift=rh=-14:bh=14:gv=4:enable='$GL',
format=yuv420p[v2]" -map "[v2]" -map "[a]" -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -movflags +faststart -t $(python3 -c "import json;print(json.load(open('timeline.json'))['cues']['end'])") "AI wedding test clip v4.mp4"
echo done
