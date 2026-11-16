"""shop_search.py SHOP 키워드  -> TSV (shop, id, price, name, extra, img, url)
SHOP: rc (알시뱅크), mc (메카솔루션), el (엘레파츠)"""
import re, sys, html, urllib.parse, urllib.request

UA = {"User-Agent": "Mozilla/5.0"}

def get(url, enc="utf-8"):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return r.read().decode(enc, "ignore")

def clean(s):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()

def rc(kw):
    q = urllib.parse.quote(kw.encode("euc-kr"))
    t = get(f"https://www.rcbank.co.kr/shop/goods/goods_search.php?searched=Y&skey=all&sword={q}", "euc-kr")
    seen = {}
    for m in re.finditer(r'goodsno=(\d+)[^>]*>(.*?)</a>', t, re.S):
        g, s = m.group(1), clean(m.group(2))
        if s and g not in seen:
            tail = t[m.end():m.end() + 1500]
            p = re.search(r'([\d,]+)\s*원', tail)
            head = t[max(0, m.start() - 2500):m.start()]
            imgs = re.findall(r'<img[^>]*src=["\']?([^"\' >]+)', head)
            img = imgs[-1] if imgs else ""
            if img.startswith(".."): img = "https://www.rcbank.co.kr/shop" + img[2:]
            elif img.startswith("/"): img = "https://www.rcbank.co.kr" + img
            soldout = "품절" if "soldout" in tail[:800].lower() or "품절" in tail[:800] else ""
            seen[g] = (p.group(1).replace(",", "") if p else "", s, soldout, img,
                       f"https://www.rcbank.co.kr/shop/goods/goods_view.php?goodsno={g}")
    return seen

def mc(kw):
    t = get("https://mechasolution.com/goods/goods_search.php?keyword=" + urllib.parse.quote(kw))
    out = {}
    for blk in t.split('<div class="item_box')[1:]:
        g = re.search(r'goodsNo=(\d+)', blk)
        if not g: continue
        n = re.search(r'class="item_name">(.*?)</strong>', blk, re.S)
        p = re.search(r'class="item_price">.*?<em>([\d,]+)</em>', blk, re.S)
        img = re.search(r'<img\s+src="([^"]+)"', blk)
        so = "품절" if "item_soldout" in blk[:40] or "icon_soldout" in blk else ""
        out[g.group(1)] = (p.group(1).replace(",", "") if p else "", clean(n.group(1)) if n else "", so,
                           img.group(1) if img else "",
                           f"https://mechasolution.com/goods/goods_view.php?goodsNo={g.group(1)}")
    return out

def el(kw):
    t = get("https://www.eleparts.co.kr/goods/search?search_text=" + urllib.parse.quote(kw))
    out = {}
    for blk in t.split('<td class="relative _quickview">')[1:]:
        g = re.search(r'/goods/view\?no=(\d+)', blk)
        if not g: continue
        n = re.search(r'name="goodsviewlink">(.*?)</a>', blk[200:], re.S)
        sub = re.search(r'class="subtitle">(.*?)</li>', blk, re.S)
        p = re.search(r'salep-val="([\d.]+)"', blk)
        img = re.search(r'small_goods_image" src="([^"]+)"', blk)
        foreign = "해외" if 'redicon' in blk[:3000] else "국내"
        out[g.group(1)] = (p.group(1).split(".")[0] if p else "",
                           clean(n.group(1)) if n else "",
                           foreign + " | " + (clean(sub.group(1))[:150] if sub else ""),
                           img.group(1) if img else "",
                           f"https://www.eleparts.co.kr/goods/view?no={g.group(1)}")
    return out

shop, kw = sys.argv[1], sys.argv[2]
res = {"rc": rc, "mc": mc, "el": el}[shop](kw)
print("shop\tid\tprice\tname\textra\timg\turl")
for g, (p, n, x, img, u) in res.items():
    print(f"{shop}\t{g}\t{p}\t{n}\t{x}\t{img}\t{u}")
print(f"# {shop} {kw}: {len(res)}", file=sys.stderr)
