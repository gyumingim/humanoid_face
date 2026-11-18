import sys,os,io
sys.path.insert(0,sys.argv[1]); from PIL import Image
src,out=sys.argv[2],sys.argv[3]
m=[('wm_ameca.jpg','01_ameca.jpg'),('wm_sophia.jpg','02_sophia.jpg'),('wm_geminoid.jpg','03_geminoid_hi1.jpg'),('affetto_g1.jpg','04_affetto.jpg'),('eva_gr1.jpg','05_eva.jpg'),('emo_press.jpg','06_emo.jpg'),('nikola2026_g2.webp','07_nikola_expressions.jpg'),('morph_teaser.png','08_morpheus_overview.jpg'),('ahead_product_m1.png','09_aheadform_origin_m1.jpg'),('morph_mechanial_face.png','10_morpheus_linkage_tendon.jpg'),('morph_sup_motor.png','11_morpheus_motor_map.jpg'),('morph_material_thickness.png','12_morpheus_skin_thickness.jpg'),('utokyo_400242949.png','13_tokyo_perforation_anchor.jpg'),('eva_gr3.jpg','14_eva_wire_skin_anchor.jpg'),('cogley_eye.jpg','15_cogley_eye_mechanism.jpg'),('mp_keypoints.png','16_mediapipe_face_landmarks.jpg')]
for a,b in m:
    im=Image.open(os.path.join(src,a))
    if im.mode in('RGBA','LA','P'):
        im=im.convert('RGBA'); bg=Image.new('RGB',im.size,'white'); bg.paste(im,mask=im.split()[3]); im=bg
    else: im=im.convert('RGB')
    if im.width>1000: im=im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)
    q=85
    while True:
        buf=io.BytesIO(); im.save(buf,'JPEG',quality=q,optimize=True,progressive=True)
        if buf.tell()<250_000 or q<=50: break
        q-=5
    open(os.path.join(out,b),'wb').write(buf.getvalue())
    t=Image.open(os.path.join(out,b)); t.verify()
    print(b,im.size,q,buf.tell()//1024,'KB')
