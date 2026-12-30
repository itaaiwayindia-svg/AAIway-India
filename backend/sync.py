"""Copies every page, post, link and image from aaiwayindia.in into this project."""
import hashlib, json, re
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
import requests
from bs4 import BeautifulSoup

BASE = "https://aaiwayindia.in/"
ROOT = Path(__file__).parent
MEDIA = ROOT.parent / "frontend" / "public" / "media"
MEDIA.mkdir(parents=True, exist_ok=True)
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (site migration)"
KEEP = {"h1","h2","h3","h4","h5","h6","p","ul","ol","li","a","img","strong","b","em","br","table","tbody","tr","td","th","blockquote"}
SKIP = re.compile(r"/(wp-admin|wp-json|wp-content|wp-login|feed|category|tag|author)\b|\?|\.(jpe?g|png|gif|webp|pdf|zip)$", re.I)
images, external, failed = {}, {}, []

def internal(u): return urlparse(u).netloc.replace("www.", "") == "aaiwayindia.in"
def slug(u): return urlparse(u).path.strip("/").replace("/", "-") or "home"

def save(u):
    if u in images: return images[u]
    path = urlparse(u).path
    tries = [u]
    if path.startswith("/wp-content/uploads/"):
        alt = BASE + path.lstrip("/")
        tries += [alt, re.sub(r"-\d+x\d+(?=\.\w+$)", "", alt)]
    for t in tries:
        try:
            r = S.get(t, timeout=30); r.raise_for_status()
        except Exception:
            continue
        if not r.headers.get("content-type", "").startswith("image"): continue
        name = hashlib.md5(r.content).hexdigest()[:8] + "-" + re.sub(r"[^\w.-]", "_", unquote(path.split("/")[-1]))[-60:]
        (MEDIA / name).write_bytes(r.content)
        images[u] = "/media/" + name
        return images[u]
    failed.append(u); images[u] = ""
    return ""

def clean(node, page):
    for t in node.select("script,style,noscript,form,nav,iframe[src*=captcha]"): t.decompose()
    for c in node.select("[data-to-value]"): c.string = c["data-to-value"]
    for f in node.select("iframe[src]"):
        external[f["src"]] = "Embedded content"
    found = []
    for t in node.find_all(True):
        if t.name not in KEEP: t.unwrap(); continue
        a = dict(t.attrs); t.attrs = {}
        if t.name == "img":
            src = a.get("data-src") or a.get("data-lazy-src") or a.get("src", "")
            local = save(urljoin(page, src)) if src and not src.startswith("data:") else ""
            if not local: t.decompose(); continue
            t.attrs = {"src": local, "alt": a.get("alt", ""), "loading": "lazy"}; found.append(local)
        elif t.name == "a" and a.get("href"):
            h = urljoin(page, a["href"])
            if internal(h) and not SKIP.search(h): t["href"] = "#/p/" + slug(h)
            elif re.match(r"(https?|mailto|tel):", h):
                t["href"] = h
                if not internal(h): external.setdefault(h, t.get_text(strip=True) or urlparse(h).netloc or h)
    return node.decode_contents(), found

def run():
    queue = [BASE]
    for m in ["wp-sitemap.xml", "sitemap_index.xml", "sitemap.xml"]:
        maps = [BASE + m]
        while maps:
            try: x = S.get(maps.pop(), timeout=30).text
            except Exception: continue
            for u in re.findall(r"<loc>\s*(.*?)\s*</loc>", x):
                (maps if u.endswith(".xml") else queue).append(u)
    seen, pages, footer = set(), [], ""
    while queue and len(seen) < 400:
        u = queue.pop(0).split("#")[0]
        if u in seen or not internal(u) or SKIP.search(u): continue
        seen.add(u)
        try:
            r = S.get(u, timeout=30); r.raise_for_status()
        except Exception:
            failed.append(u); continue
        if "html" not in r.headers.get("content-type", ""): continue
        soup = BeautifulSoup(r.text, "html.parser")
        queue += [urljoin(u, href) for a in soup.select("a[href]")
                  if isinstance((href := a.get("href")), str)]
        body = str(soup.body.get("class")) if soup.body else ""
        title = soup.title.get_text() if soup.title else slug(u)
        title = title.split(" – ")[0].strip()
        f = (soup.select("footer") or [None])[-1]
        if f:
            html, _ = clean(f, u); footer = footer or html; f.decompose()
        main = soup.select_one("#content") or soup.select_one("main") or soup.body
        if slug(u) == "home" and soup.body:
            main = soup.body
            for t in main.select("#masthead, .skip-link"): t.decompose()
        if not main: continue
        html, imgs = clean(main, u)
        pages.append({"slug": slug(u), "title": title, "post": "single-post" in body, "html": html, "images": imgs})
        print("page:", u)
    n = 1
    while True:  # whole media library, if WordPress allows it
        try:
            items = S.get(f"{BASE}wp-json/wp/v2/media?per_page=100&page={n}", timeout=30).json()
            if not isinstance(items, list) or not items: break
            for i in items:
                if i.get("media_type") == "image": save(i["source_url"])
        except Exception: break
        n += 1
    data = {"pages": pages, "footer": footer, "gallery": sorted({v for v in images.values() if v}),
            "links": [{"url": k, "label": v} for k, v in external.items()]}
    if not pages: raise SystemExit("No pages downloaded. Check your internet connection.")
    (ROOT / "site.json").write_text(json.dumps(data), encoding="utf-8")
    print(f"\n{len(pages)} pages, {len(data['gallery'])} images, {len(external)} external links, {len(failed)} failed")
    for u in failed: print("failed:", u)

run()
