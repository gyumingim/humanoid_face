"""디바이스마트 검색 결과 긁기: python3 -I dm_search.py 키워드 [최대페이지] > out.tsv"""
import json, sys, time, urllib.parse, urllib.request

def fetch(keyword, page, perpage=100):
    q = urllib.parse.urlencode({"search_text": keyword, "page": page, "perpage": perpage})
    req = urllib.request.Request(
        "https://www.devicemart.co.kr/goods/search_sse_stream?" + q,
        headers={"User-Agent": "Mozilla/5.0", "Accept": "text/event-stream"})
    buf = []
    with urllib.request.urlopen(req, timeout=40) as r:
        for raw in r:
            line = raw.decode("utf-8", "ignore").rstrip("\n")
            buf.append(line)
            if line.startswith("event: end") or line.startswith("event: close"):
                break
    for blk in "\n".join(buf).split("\n\n"):
        if "event: sphinx_result" in blk:
            data = "".join(l[5:].strip() for l in blk.split("\n") if l.startswith("data:"))
            return json.loads(data)["list"]
    return {"record": [], "page": {"totalpage": 0}}

kw = sys.argv[1]
maxp = int(sys.argv[2]) if len(sys.argv) > 2 else 999
print("goods_no\tprice\tname\tsummary\treviews\tsold\turl")
p = 1
while True:
    L = fetch(kw, p)
    for r in L["record"]:
        s = (r.get("summary") or "").replace("\t", " ").replace("\n", " ")
        print(f'{r["goods_seq"]}\t{int(float(r["price"]))}\t{r["goods_name"]}\t{s}\t{r.get("review_count")}\t{r.get("purchase_ea")}\thttps://www.devicemart.co.kr/goods/view?no={r["goods_seq"]}')
    tp = int(L["page"].get("totalpage") or 0)
    print(f"# page {p}/{tp} total {L['page'].get('totalcount')}", file=sys.stderr)
    if p >= tp or p >= maxp:
        break
    p += 1
    time.sleep(1.0)
