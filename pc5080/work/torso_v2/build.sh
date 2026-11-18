#!/bin/bash
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso_v2
cd $SP/src; cat 00_head.html 01_core.js 02_parts.js 03_shape.js 04b_specs.js 04_frames_pelvis.js 05_chest.js 06_dyn.js 07_skin.js 08_deform.js 09_ana.js 10_chk.js 11_tables.js 12_tables2.js 13_acc.js 14_ui.js > $SP/torso_v2.html
echo built $(wc -c < $SP/torso_v2.html)
