# Example: "Skydive vs VoiceOS" (talking head + screen-recording B-roll)

A story layer for a second video. It shows features the first example doesn't have:
- **B-roll in a floating window:** a 16:9 screen recording, cropped and shown with rounded corners, a deep shadow and a slow zoom, sped up to 2× for gameplay. The captions stay on screen. See `load_clip`, `place_window`, `card_skydive` and `card_demo`.
- **A screenshot as proof:** a tweet card that floats in, with a red marker underline drawn in sync with a word (`ov_tweet`).
- **A scroll-stopping hook:** a glitch slam on frame 1, a progress bar that races to 100%, and a red "0% DELETED" on the keyword (`ov_hook`).
- **Parallel rendering:** `CHUNK=i/n` renders one slice of the timeline per process.

Use it by copying `render.py` and `audio.py` over the ones in `pipeline/`, with `script.json` in your work folder, and:
```bash
export REEL_BROLL=/path/to/screen_recording.mp4 REEL_TWEET=/path/to/tweet.jpg
./run.sh transcribe talking.mp4 && cp examples/skydive-voiceos/script.json work/
cd work && python3 ../pipeline/align.py
for i in 0 1 2 3; do CHUNK=$i/4 python3 ../pipeline/render.py & done; wait
printf "file 'chunk_%d.mp4'\n" 0 1 2 3 > chunks.txt && ffmpeg -f concat -safe 0 -i chunks.txt -c copy video_only.mp4
python3 ../pipeline/voice.py && python3 ../pipeline/audio.py && bash ../pipeline/mix.sh ../output
```
The crop boxes (`BROWSER`, `GAME`) and clip times are specific to this recording.
