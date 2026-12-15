#!/usr/bin/env bash
# One-time setup: Python packages, open-source speech models, open-licensed fonts.
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Please install ffmpeg first (apt install ffmpeg / brew install ffmpeg)"; exit 1; }
pip install -r requirements.txt

mkdir -p assets/models assets/fonts
REL=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models
cd assets/models
[ -f silero_vad.onnx ] || curl -fL -o silero_vad.onnx $REL/silero_vad.onnx
for m in sherpa-onnx-whisper-small sherpa-onnx-zipformer-gigaspeech-2023-12-12; do
  [ -d $m ] || { curl -fL -o $m.tar.bz2 $REL/$m.tar.bz2 && tar xjf $m.tar.bz2 && rm $m.tar.bz2; }
done
cd ../fonts
G=https://raw.githubusercontent.com/google/fonts/main/ofl
get(){ [ -f "$2" ] || curl -fL -o "$2" "$G/$1"; }
get instrumentserif/InstrumentSerif-Italic.ttf     InstrumentSerif-Italic.ttf
get instrumentserif/InstrumentSerif-Regular.ttf    InstrumentSerif-Regular.ttf
get "inter/Inter%5Bopsz,wght%5D.ttf"               "Inter[opsz,wght].ttf"
get anton/Anton-Regular.ttf                        Anton-Regular.ttf
get "jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"    "JetBrainsMono[wght].ttf"
get "unbounded/Unbounded%5Bwght%5D.ttf"            "Unbounded[wght].ttf"
get "playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf" "PlayfairDisplay-Italic[wght].ttf"
echo "Setup complete."
