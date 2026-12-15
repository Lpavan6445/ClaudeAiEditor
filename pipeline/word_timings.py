import sherpa_onnx, soundfile as sf, numpy as np, json, sys
from config import WORK as S, MODELS
M=MODELS+"/sherpa-onnx-zipformer-gigaspeech-2023-12-12/"
rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M+"encoder-epoch-30-avg-1.int8.onnx",decoder=M+"decoder-epoch-30-avg-1.onnx",joiner=M+"joiner-epoch-30-avg-1.int8.onnx",tokens=M+"tokens.txt",num_threads=4,decoding_method="modified_beam_search")
audio,sr=sf.read(S+"/audio16k.wav",dtype="float32")
segs=json.load(open(S+"/segments.json"))
words=[]
for sg in segs:
    a=int(max(0,sg['start']-0.15)*16000); b=int((sg['end']+0.15)*16000)
    s=rec.create_stream(); s.accept_waveform(16000,audio[a:b]); rec.decode_stream(s)
    r=s.result; toks=r.tokens; ts=r.timestamps
    cur=None
    for t,tt in zip(toks,ts):
        tt+=a/16000
        if t.startswith(("▁"," ")) or cur is None:
            if cur: words.append(cur)
            cur=dict(w=t.replace("▁","").strip(),s=tt)
        else: cur['w']+=t
    if cur: words.append(cur)
    print(f"{sg['start']:.2f}", r.text)
json.dump(words,open(S+"/zwords.json","w"))
