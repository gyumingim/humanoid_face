import re
def ed(p,reps):
    s=open(p,encoding='utf8').read()
    for a,b in reps:
        assert a in s,(p,a[:60]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('src/01_body.html',[
("<b>초안 v3</b>","<b>초안 v4</b>"),("<h1>로봇 팔 초안 v3</h1>","<h1>로봇 팔 초안 v4</h1>"),
("손가락: MCP 1개 입력 + 4절 링크 2개로 PIP·DIP 연동. 손가락 서보는 아래팔 안, 케이블은 보우덴 시스로 손목을 지남. 엄지 = CMC 2축 + 굽힘 1 (구동기 3). 약지·소지 = 서보 1개 + 차동 풀리.",
 "손가락: MCP 1개 입력 + 4절 링크 2개로 PIP·DIP 연동. 손가락 구동기 = 아래팔 안 Dynamixel XC330 6개 (3·2·1 줄). 줄은 시스 없이 손목 두 축 교점(±3 mm)을 지나고, 굽힘 줄 1가닥 + 손바닥 복귀 스프링. 엄지 = CMC 2축 + 굽힘 1. 약지·소지 = 서보 1개 + 손바닥 차동 풀리. 손목 = N20 리드스크류 2개."),
("    <label class=\"ck\"><input type=\"checkbox\" id=\"ckSpring\" checked> 어깨 중력보상 스프링 (몸통 안)</label>\n",""),
("<summary>1. 케이블·시스</summary>","<summary>1. 손목 통과 줄 (시스 없음)</summary>"),
])
ed('src/02_arm.js',[
("let THUMB={C:[35.3,-10.2,17.7],Lmc:37.6,L:[30.3,24.5],rS:[12.2,10.6,9.9],rB:[6.2,5.2,4.4],fb:{a:[-2.30,-4.78],b:[-5.98,2.76]},\n  aA:{az:-13.9,el:29.6},bAng:90,d0:{az:31.1,el:-31.1},roll:116.5};",
 "// v4: CMC position/axes re-searched (scratchpad search5.js: 19 starts per pinch, 160 candidates + local refine)\nlet THUMB={C:[40.9,-9.5,21.2],Lmc:41.2,L:[31,25],rS:[12.2,10.6,9.9],rB:[6.2,5.2,4.4],fb:{a:[-2.30,-4.78],b:[-5.98,2.76]},\n  aA:{az:-10.1,el:-3.4},bAng:63.2,d0:{az:17.3,el:-23.6},roll:104.5};"),
])
ed('src/07_check.js',[("const t1=box(10,10,10,M.test,fore,V(-163,0,22),'시험상자1','struct');","const t1=box(10,10,10,M.test,fore,V(-134,0,21),'시험상자1','struct');")])
s=open('src/11_main.js',encoding='utf8').read()
i=s.index("document.getElementById('parts').innerHTML=`"); j=s.index("const slDiv=")
parts='''document.getElementById('parts').innerHTML=`
<b>구동기 16개 = 손가락·엄지 6 + 손목 2 + 아래팔 회전 1 + 팔꿈치 1 + 어깨 3 (+ 손바닥 복귀 스프링)</b><br>
· 손가락·엄지·아래팔 회전: ${XC.name} 7개 — ${XC.spec}. 아래팔 안 배치: 회전 1 (d 56–82, 자뼈 쪽, 기어 3:1) / P줄 검지·중지·약지+소지 (d 84–118) / Q줄 엄지 MCP·CMC A (d 120–154) / R줄 엄지 CMC B (d 156–190). 혼 축 위치(몸체 중심에서 ${XC_HORN} mm)는 가정. 6 V 버스 (아래팔 안 강압기 1개, 팔꿈치 통과 전선 3가닥).<br>
· 손목: ${N20.name} — ${N20.spec}; ${SCREW.name}. 캐리지가 대각 줄 한 쌍을 당김.<br>
· 줄: ${CABLE.name}. 손목 구간 시스 없음 — 2×3 빗이 두 축 교점 ±3 mm. 손가락은 굽힘 줄 1가닥 + ${RSPR.name}. 엄지 CMC 드럼 안 태엽 스프링 (가정, 그림 생략).<br>
· 약지·소지: 서보 1개 + 손바닥 떠 있는 차동 풀리 → 한쪽이 막히면 다른 쪽이 계속 굽음.<br>
· 팔꿈치: ${ACTS.RS02.name} + 벨트 16:13, 축은 굽힘쪽으로 ${HE} mm. 0–135°. 위팔 가로판·클레비스는 뒤쪽 절반으로 물림, 안쪽 주름은 축에서 ${ELB_KO} mm 밖 (가정). 아래팔 회전 6801 ×2 (d 25·45).<br>
· 어깨: 굽힘·벌림 = ${ACTS.HD70.name} 2개 몸통 안 같은 축 (벌림은 중공 속축 + 베벨 1:1). 회전 = ${ACTS.RS02.name}. <b>중력보상 스프링·캠 없음.</b><br>
<b>출처</b>: XC330-M288-T — emanual.robotis.com/docs/en/dxl/x/xc330-m288/ (치수·질량·토크·속도·다회전). N20 HPCB 6 V 비율별 정지토크·속도 — pololu.com/product/3071 비교표 (외삽값). EYOU RHU20L-70 / RobStride 02 — 판매처 표기 (rcdrone.top, openelab.io), 공식 데이터시트 확인 필요.<br>
<b>가정</b>: 위에 출처 없는 값 전부 (줄 강도·효율·마찰, 스프링, 스크류 효율, 재료 허용치, 사람 치수). 외부 3D 에셋 없음.`;
'''
s=s[:i]+parts+s[j:]
s=s.replace("['ckSpring','ckLoad'].forEach(id=>document.getElementById(id).addEventListener('change',update));","document.getElementById('ckLoad').addEventListener('change',update);")
s=s.replace("  if(h.spring==='0')document.getElementById('ckSpring').checked=false;if(h.labels==='1')","  if(h.labels==='1')")
s=s.replace("resize();applyTheme();captureRest();buildSheaths();initSheathLengths();buildCollision();setJoints();scene.updateMatrixWorld(true);computeStatic();",
 "resize();applyTheme();captureRest();buildCables();initCables();setJoints();scene.updateMatrixWorld(true);updateCables(false);buildCollision();computeStatic();")
open('src/11_main.js','w',encoding='utf8').write(s)
