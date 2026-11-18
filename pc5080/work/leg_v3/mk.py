import sys,os
S=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(S,sys.argv[1]),encoding='utf-8').read().replace('//TORSO',open(os.path.join(S,'torso_port.js'),encoding='utf-8').read())
h=open(r"C:/Users/a3162/Desktop/humanoid_face/reports/leg3d.html",encoding='utf-8').read()
i=h.rfind('</body>')
open(os.path.join(S,sys.argv[2]),"w",encoding='utf-8').write(h[:i]+'<script>setTimeout(function(){'+js+'},3000);</script>\n'+h[i:])
