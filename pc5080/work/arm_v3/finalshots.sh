#!/bin/bash
cd /c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v3
./shot.sh hand_back "panel=0&preset=rest&view=hand" 40000
./shot.sh palm "panel=0&preset=rest&view=palm" 40000
./shot.sh fist "panel=0&preset=fist&view=fistc" 40000
./shot.sh pinch "panel=0&preset=pinch&view=grip" 60000
./shot.sh elbow130 "panel=0&elbow=130&sflex=20&view=elbin" 40000
./shot.sh arm_full "panel=0&arm=relax&view=arm" 40000
./shot.sh face_touch "panel=0&arm=face&view=arm" 40000
./shot.sh xray_hand "panel=0&mode=xray&view=hand" 40000
./shot.sh xray_forearm "panel=0&mode=xray&view=side" 40000
./shot.sh xray_elbow130 "panel=0&mode=xray&elbow=130&view=elbin" 40000
./shot.sh wrist70 "panel=0&wflex=70&view=wrist" 40000
./shot.sh panel "preset=rest" 40000
echo shotsdone
