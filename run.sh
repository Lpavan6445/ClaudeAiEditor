#!/usr/bin/env bash
# Usage:
#   ./run.sh transcribe path/to/video.mp4   -> work/segments.json (+ draft script.json to correct)
#   ./run.sh build                          -> output/reel.mp4 and output/reel_no_music.mp4
#   ./run.sh preview 1.5,9.8,45.9           -> work/prev_<t>.jpg stills (output-timeline seconds)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
export REEL_WORK="${REEL_WORK:-$ROOT/work}"; mkdir -p "$REEL_WORK" "$ROOT/output"
P="$ROOT/pipeline"; cd "$REEL_WORK"
case "${1:-}" in
  transcribe)
    cp "$2" "$REEL_WORK/input.mp4"
    ffmpeg -v error -y -i input.mp4 -ac 1 -ar 16000 audio16k.wav
    python3 "$P/transcribe.py" en
    python3 "$P/word_timings.py"
    [ -f script.json ] || python3 -c "import json;s=json.load(open('segments.json'));json.dump({str(i):x['text'] for i,x in enumerate(s)},open('script.json','w'),indent=1)"
    echo "Now correct the text in $REEL_WORK/script.json, then: ./run.sh build" ;;
  build)
    python3 "$P/align.py" >/dev/null
    python3 "$P/voice.py"
    python3 "$P/render.py"            # writes video_only.mp4 + timeline.json
    python3 "$P/audio.py"             # writes music.wav + sfx.wav from timeline.json
    bash "$P/mix.sh" "$ROOT/output" ;;
  preview)
    python3 "$P/align.py" >/dev/null; python3 "$P/render.py" "$2" ;;
  *) sed -n 2,5p "$0"; exit 1 ;;
esac
