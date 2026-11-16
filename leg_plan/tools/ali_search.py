"""AliExpress 검색 결과(원화) 긁기: python3 -I ali_search.py 키워드 > out.tsv
주의: 가격은 상품의 '가장 싼 옵션(SKU)' 가격이라 다른 옵션(액세서리 등)일 수 있음. 배송비 별도."""
import json, re, sys, urllib.parse, urllib.request
kw = sys.argv[1]
url = "https://www.aliexpress.com/w/wholesale-" + urllib.parse.quote(kw.replace(" ", "-")) + ".html"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "ko-KR,ko"})
h = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "ignore")
i = h.find('"itemList":{"content":')
print("productId\tprice_krw\ttitle\timg\turl")
if i < 0:
    print("# itemList 없음 (봇 차단?)", file=sys.stderr); sys.exit(0)
dec = json.JSONDecoder()
obj, _ = dec.raw_decode(h, i + len('"itemList":'))
for it in obj.get("content", []):
    try:
        t = it["title"]["displayTitle"].replace("\t", " ")
        p = it["prices"]["salePrice"]["minPrice"]
        img = "https:" + it["image"]["imgUrl"]
        pid = it["productId"]
    except Exception:
        continue
    print(f"{pid}\t{p}\t{t}\t{img}\thttps://www.aliexpress.com/item/{pid}.html")
