#!/usr/bin/env python3
"""Build the self-contained v2 deck from src/ (style.css, body.html, core.js, scenes.js).

Everything is inlined (fonts as base64 woff2, images as data URIs, CSS, JS) so the
single output file opens anywhere: Safari from Google Drive, a USB stick, no Wi-Fi.

Usage:  python3 build.py
Output: How (not) to use AI - v2.html
"""
import base64, pathlib, re, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "src"
OUT = HERE / "How (not) to use AI - v2.html"
CACHE = HERE / "src" / ".fonts.css"          # embedded-font CSS, cached so rebuilds work offline
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
FONTS = ("https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,200..800;1,200..800"
         "&family=Atkinson+Hyperlegible+Mono:wght@200..800&display=swap")


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
        return r.read()


def fonts_css():
    if CACHE.exists():
        return CACHE.read_text()
    css = fetch(FONTS).decode()
    out = []
    for block in re.findall(r"/\* latin \*/\s*(@font-face\s*{[^}]+})", css):
        url = re.search(r"url\((https://[^)]+)\)", block).group(1)
        data = base64.b64encode(fetch(url)).decode()
        out.append(re.sub(r"url\([^)]+\)\s*format\('[^']+'\)", f"url(data:font/woff2;base64,{data}) format('woff2')", block))
    print(f"  embedded {len(out)} font files")
    CACHE.write_text("\n".join(out))
    return CACHE.read_text()


def inline_images(html):
    def repl(m):
        p = HERE / m.group(1)
        mime = "image/png" if p.suffix == ".png" else "image/webp"
        return f'src="data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"'
    return re.sub(r'src="(assets/[^"]+)"', repl, html)


def main():
    base = pathlib.Path.home() / ".claude/plugins/cache/frontend-slides/frontend-slides/2.1.0/skills/frontend-slides/viewport-base.css"
    stage_css = (SRC / "viewport-base.css").read_text() if (SRC / "viewport-base.css").exists() else base.read_text()
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>How (not) to use AI</title>
<style>
{fonts_css()}
</style>
<style>
{stage_css}
{(SRC / 'style.css').read_text()}
</style>
</head>
<body>
{inline_images((SRC / 'body.html').read_text())}
<script>
{(SRC / 'core.js').read_text()}
{(SRC / 'scenes.js').read_text()}
</script>
</body>
</html>
"""
    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT.name}  ({OUT.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
