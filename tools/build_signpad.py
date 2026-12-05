#!/usr/bin/env python3
"""Build signpad/signpad.html: one self-contained file.

Inlines theme/matte.css (fonts as base64) and the vendored ExcelJS, jsPDF and JSZip.
Usage: python3 tools/build_signpad.py
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "signpad" / "signpad.src.html"
OUT = ROOT / "signpad" / "signpad.html"


def inline_css():
    css = (ROOT / "theme" / "matte.css").read_text()

    def font(m):
        p = (ROOT / "theme" / m.group(1)).resolve()
        return "url(data:font/woff2;base64," + base64.b64encode(p.read_bytes()).decode() + ")"

    css = re.sub(r"url\((\.\./vendor/fonts/[^)]+\.woff2)\)", font, css)
    return "<style>\n" + css + "\n</style>"


def inline_js(name):
    js = (ROOT / "vendor" / name).read_text()
    js = js.replace("</script", "<\\/script")
    return "<script>\n" + js + "\n</script>"


def main():
    html = SRC.read_text()
    html = html.replace("<!--MATTE_CSS-->", inline_css())
    libs = "\n".join(inline_js(n) for n in ("exceljs.min.js", "jspdf.umd.min.js", "jszip.min.js"))
    html = html.replace("<!--LIBS-->", libs)
    OUT.write_text(html)
    print("wrote", OUT, round(OUT.stat().st_size / 1024), "KB")


if __name__ == "__main__":
    main()
