import io, os
here = os.path.dirname(os.path.abspath(__file__))
src = io.open(r"C:\Users\a3162\Desktop\humanoid_face\reports\hand3d.html", encoding="utf-8").read()
inj = io.open(os.path.join(here, "inject.js"), encoding="utf-8").read()
tail = "<script>\ntry{" + inj + "}catch(e){const p=document.createElement('pre');p.textContent='@@@ERR '+e.stack+'@@@';document.body.appendChild(p);}\n</script></body>"
io.open(os.path.join(here, "hand3d_test.html"), "w", encoding="utf-8").write(src.replace("</body>", tail))
print("ok")
