import sys,os,glob
sys.path.insert(0,sys.argv[1]); from PIL import Image
Image.MAX_IMAGE_PIXELS=None
out=sys.argv[3]; os.makedirs(out,exist_ok=True)
for f in sorted(glob.glob(os.path.join(sys.argv[2],'*'))):
    if f.endswith('.html'): continue
    try:
        im=Image.open(f); im.load(); print(os.path.basename(f),im.format,im.size,im.mode)
        im=im.convert('RGB'); im.thumbnail((600,600)); im.save(os.path.join(out,os.path.basename(f).rsplit('.',1)[0]+'.jpg'),quality=70)
    except Exception as e: print('FAIL',f,e)
