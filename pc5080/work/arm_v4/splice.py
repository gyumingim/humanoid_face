p='src/08_analysis.js'; s=open(p,encoding='utf8').read()
i=s.index('// ================= tip force'); j=s.index('// ================= appearance numbers')
s=s[:i]+open('new08.js',encoding='utf8').read()+s[j:]
s=s.replace("add('아래팔','케이블·시스·전선 (가정)',0.06,'가정');","add('아래팔','줄·전선·강압기 (가정)',0.04,'가정');")
open(p,'w',encoding='utf8').write(s)
