#!/bin/bash
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v4
cd $SP/src
{ cat 00_head.html 01_body.html; for f in 02_arm.js 03_hand.js 04_skin.js 05_kin.js 06_cables.js 07_check.js 08_analysis.js 09_report.js 10_ui.js 11_main.js; do cat $f; done; printf '</script>\n</body>\n</html>\n'; } > $SP/v4.html
sed "s#<body>#<body><script>window.ERRS=[];addEventListener('error',e=>ERRS.push(e.message+' @'+e.lineno));</script>#" $SP/v4.html | sed "s#</body>#<script src=\"${DBG:-dbg.js}\"></script></body>#" > $SP/v4d.html
wc -c $SP/v4.html
