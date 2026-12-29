#!/usr/bin/env python3
"""Joins src/ into the single page the site serves: index.html."""
import pathlib
d = pathlib.Path(__file__).parent
js = "".join(f"\n/* ===== {f.name} ===== */\n" + f.read_text() for f in sorted((d/"src").glob("*.js")))
assert "</script" not in js
body = (d/"src/shell.html").read_text().replace("<title>Jelly marble demo</title>", "<title>Jelly marble</title>") + "<script>{\n" + js + "\n}</script>\n"
head = (d/"src/head.html").read_text()
(d/"index.html").write_text(head + body + "\n</body></html>\n")
print("built index.html")
