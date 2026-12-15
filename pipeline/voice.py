"""Cut the voice track to the edit (same keep-list as the video) and master it."""
import subprocess
from edl import keep
from config import VIDEO as V
parts=[];labels=""
for i,(a,b) in enumerate(keep):
    d=b-a
    parts.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-0.015:.4f}:d=0.015[a{i}]")
    labels+=f"[a{i}]"
fc=";".join(parts)+f";{labels}concat=n={len(keep)}:v=0:a=1,aresample=48000,"\
 "highpass=f=75,afftdn=nf=-28:tn=1,"\
 "equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=10000:t=h:w=0.7:g=1.5,"\
 "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,alimiter=limit=0.95,apad=pad_dur=1.2[out]"
subprocess.run(["ffmpeg","-v","error","-y","-i",V,"-filter_complex",fc,"-map","[out]","-ac","2","voice_raw.wav"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i","voice_raw.wav","-af","loudnorm=I=-15:TP=-1.5:LRA=7","-ar","48000","voice.wav"],check=True)
print("voice.wav written")
