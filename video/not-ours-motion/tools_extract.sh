#!/bin/bash
# id file in dur [crop]
R=../spacex/footage/raw
ex() { id=$1; f=$2; s=$3; d=$4; crop=$5; mkdir -p assets/foot/$id; rm -f assets/foot/$id/*.jpg
  vf="fps=30,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720"; [ -n "$crop" ] && vf="$crop,$vf"
  ffmpeg -loglevel error -y -ss $s -i $R/$f.mp4 -t $d -vf "$vf" -q:v 4 assets/foot/$id/%04d.jpg; }
ex surf turtles_release 150 6 &
ex release turtles_release 176 7 &
ex boxes turtles_release 112 6 &
ex wade turtles_release 128 6 &
wait
ex walk turtles_release 104 6 &
ex crate turtles_release 166 5 &
ex hatch hatchlings 129 7 "crop=600:338:100:56" &
ex hatchsand hatchlings 83 5 "crop=600:338:100:56" &
wait
ex trail starship6_iss 108 9 &
ex coast starship6_iss 95 6 &
ex rs25 rs25 12 6 &
ex slsfire sls_booster 1299 6 &
wait
ex rlab rocketlab 12 8 &
ex nightlaunch falcon_land 425 6 &
ex nightplume falcon_land 548 5 &
ex padnight falcon_land 8 6 &
wait
ex barge booster_arrival 134 6 &
ex crew booster_arrival 164 6 &
ex gulf1 gulf_laura 296 7 &
ex gulf2 gulf_laura 468 7 &
wait
ex milton gulf_milton 148 6 &
ex kscwater booster_arrival 8 5 &
wait
