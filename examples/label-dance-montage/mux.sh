m=$1; n=$2; out=$3; rm -f l.txt; for i in $(seq -f %02g 0 $((n-1))); do echo "file ${m}_$i.mkv" >> l.txt; done
ffmpeg -v error -y -f concat -i l.txt -i ref.mp4 -map 0:v -map 1:a -af "afade=t=out:st=10.12:d=0.15,apad" -t 10.267 -c:v libx264 -preset slow -crf 17 -maxrate 25M -bufsize 40M -profile:v high -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart $out
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of compact $out
