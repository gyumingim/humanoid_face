#!/bin/bash
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v3
cd $SP/src
{ cat 00_head.html 01_body.html; for f in 02_arm.js 03_hand.js 04_skin.js 05_kin.js 06_cables.js 07_check.js 08_analysis.js 09_report.js 10_ui.js 11_main.js; do cat $f; done; printf '</script>\n</body>\n</html>\n'; } > $SP/v3.html
# debug copy: error capture first, dump at end
sed 's#<script>\x27use strict\x27;#<script>window.ERRS=[];window.addEventListener("error",e=>{window.ERRS.push(e.message+" @"+e.lineno);});</script><script>\x27use strict\x27;#' $SP/v3.html | sed 's#</body>#<script src="dbg.js"></script><script src="dbg2.js"></script></body>#' > $SP/v3d.html
wc -c $SP/v3.html
