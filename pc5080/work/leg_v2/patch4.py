p='C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html';s=open(p,encoding='utf-8').read()
R=[
("{const e=Math.hypot(-38-14,0)+0;const M=Fsum*e+0.6*BW*1000;const s=M/tubeW(34,28)+(Fsum+1.2*g)/tubeA(34,28);rows.push(['정강 관 Al7075 Ø34×3 (그림)',`리니어 합 ${fmt(Fsum,0)} N × 편심 ${e} mm + 무릎 ${fmt(0.6*BW,0)} N·m`,s,'Al7075 피로 150',150]);}",
 "{const e=LIN[0].P.x*-1+15;const M=Fsum*e+0.6*BW*1000;const s=M/tubeW(34,28)+(Fsum+1.2*g)/tubeA(34,28);rows.push(['정강 관 Al7075 Ø34×3 (그림)',`리니어 합 ${fmt(Fsum,0)} N × 편심 ${fmt(e,0)} mm + 무릎 ${fmt(0.6*BW,0)} N·m`,s,'Al7075 피로 150',150]);\n   const s2=Fsum*e/tubeW(26,20)+(Fsum+1.2*g)/tubeA(26,20);rows.push(['정강 관 아래 Al7075 Ø26×3 (그림)',`같은 편심 모멘트 ${fmt(Fsum*e/1000,0)} N·m (피벗~발목 사이 일정)`,s2,'Al7075 피로 150',150]);}"),
("rows.push(['대퇴 바깥판 Al7075 80×10 (그림)',`같은 모멘트 + 축력`,M/(80*100/6)+F/800,'Al7075 150',150]);",
 "rows.push(['대퇴 바깥판·경사판 Al7075 80×8 (그림)',`같은 모멘트 + 축력`,M/(80*64/6)+F/640,'Al7075 150',150]);"),
("rows.push(['벌림 캐리지 팔 Al7075 70×10 (그림)',`${fmt(F,0)} N × 46 mm`,F*46/(70*100/6),'Al7075 150',150]);","rows.push(['벌림 캐리지 팔 Al7075 70×10 (그림)',`${fmt(F,0)} N × 42 mm`,F*42/(70*100/6),'Al7075 150',150]);"),
("{const F=1.2*g;const M=F*78;rows.push(['대퇴 아래판 Al7075 80×12 (그림)',`${fmt(F,0)} N × 78 mm (바깥판→회전축)`,M/(80*144/6),'Al7075 150',150]);",
 "{const F=1.2*g;const M=F*40;rows.push(['대퇴 아래판 Al7075 80×12 (그림)',`${fmt(F,0)} N × 40 mm (경사판 끝→회전축)`,M/(80*144/6),'Al7075 150',150]);"),
]
for a,b in R:
  assert s.count(a)==1,a[:70]
  s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s);print('ok')
