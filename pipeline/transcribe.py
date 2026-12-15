import sherpa_onnx, soundfile as sf, numpy as np, sys, json
from config import WORK as S, MODELS
lang=sys.argv[1] if len(sys.argv)>1 else ""
M=MODELS+"/sherpa-onnx-whisper-small/"
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"small-encoder.int8.onnx",decoder=M+"small-decoder.int8.onnx",tokens=M+"small-tokens.txt",language=lang,task="transcribe",num_threads=4)
audio,sr=sf.read(S+"/audio16k.wav",dtype="float32")
cfg=sherpa_onnx.VadModelConfig(); cfg.silero_vad.model=MODELS+"/silero_vad.onnx"; cfg.silero_vad.min_silence_duration=0.35; cfg.silero_vad.max_speech_duration=20; cfg.sample_rate=16000
vad=sherpa_onnx.VoiceActivityDetector(cfg,buffer_size_in_seconds=100)
segs=[]
w=cfg.silero_vad.window_size
for i in range(0,len(audio),w):
    vad.accept_waveform(audio[i:i+w])
    while not vad.empty():
        segs.append((vad.front.start,vad.front.samples)); vad.pop()
vad.flush()
while not vad.empty(): segs.append((vad.front.start,vad.front.samples)); vad.pop()
out=[]
for st,smp in segs:
    s=rec.create_stream(); s.accept_waveform(16000,np.array(smp,dtype=np.float32)); rec.decode_stream(s)
    r=s.result
    d=dict(start=st/16000,end=(st+len(smp))/16000,text=r.text.strip(),lang=getattr(r,'lang',''))
    out.append(d); print(f"{d['start']:6.2f}-{d['end']:6.2f} [{d['lang']}] {d['text']}",flush=True)
json.dump(out,open(S+"/segments.json","w"),indent=1)
