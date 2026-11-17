"""ali_search.py 변형: 판매량·평점·원가격도 출력. python3 -I ali2.py 키워드 [raw]"""
import json, sys, urllib.parse, urllib.request
kw = sys.argv[1]
url = "https://www.aliexpress.com/w/wholesale-" + urllib.parse.quote(kw.replace(" ", "-")) + ".html"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "ko-KR,ko"})
h = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "ignore")
i = h.find('"itemList":{"content":')
if i < 0:
    print("# itemList 없음 (봇 차단?)", file=sys.stderr); sys.exit(1)
obj, _ = json.JSONDecoder().raw_decode(h, i + len('"itemList":'))
if len(sys.argv) > 2:
    print(json.dumps(obj["content"][0], ensure_ascii=False, indent=1)); sys.exit()
print("productId\tprice_krw\ttitle\timg\turl\tsold\tstar")
for it in obj.get("content", []):
    try:
        t = it["title"]["displayTitle"].replace("\t", " ")
        p = it["prices"]["salePrice"]["minPrice"]
        img = "https:" + it["image"]["imgUrl"]
        pid = it["productId"]
    except Exception:
        continue
    sold = (it.get("trade") or {}).get("tradeDesc", "")
    star = (it.get("evaluation") or {}).get("starRating", "")
    print(f"{pid}\t{p}\t{t}\t{img}\thttps://www.aliexpress.com/item/{pid}.html\t{sold}\t{star}")
