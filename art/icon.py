#!/usr/bin/env python3
"""Ikona programu Wszystkie Twoje Chmury by Paker: trzy chmury w pomarańczowym pierścieniu i strzałki (pliki wędrują między chmurami).
Klatki animacji: chmury lekko płyną, a strzałki się obracają. Wynik: art/ikona-1.webp … ikona-5.webp (potem scripts/ikony.py w repozytorium strony)."""
import io, math, subprocess
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent
CLOUD = "M-70 44a40 40 0 0 1-6-79 62 62 0 0 1 119-14A47 47 0 0 1 52 44Z"


def svg(i):
    t = 2 * math.pi * i / 5
    fly = lambda x, y, s, p, fill, line: f'<g transform="translate({x + 7 * math.sin(t + p):.1f} {y + 4 * math.cos(t + p):.1f}) scale({s})"><path d="{CLOUD}" fill="{fill}" stroke="{line}" stroke-width="{12 / s:.1f}" stroke-linejoin="round"/></g>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs>
<radialGradient id="g" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dcecfb"/><stop offset="1" stop-color="#8fbce6"/></radialGradient>
<linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb454"/><stop offset="1" stop-color="#e8590c"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d3c"/><stop offset="1" stop-color="#e8590c"/></linearGradient></defs>
<circle cx="236" cy="236" r="212" fill="url(#o)"/><circle cx="236" cy="236" r="188" fill="url(#g)"/>
{fly(160, 168, .86, 0, "#bfe3d0", "#2b8a62")}{fly(312, 176, .8, 2, "#ffd9ad", "#d9660f")}{fly(232, 268, 1.32, 4, "#ffffff", "#2f6fb0")}
<g transform="translate(374 374) rotate({36 * i})"><circle r="112" fill="url(#s)" stroke="#fff" stroke-width="16"/>
<g fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"><path d="M-54 -14A56 56 0 0 1 44 -34M46 -66V-32H12"/><path d="M54 14A56 56 0 0 1 -44 34M-46 66V32H-12"/></g></g></svg>'''


for n in range(5):
    png = subprocess.run(["rsvg-convert", "-w", "512", "-h", "512"], input=svg(n).encode(), stdout=subprocess.PIPE, check=True).stdout
    Image.open(io.BytesIO(png)).convert("RGBA").save(OUT / f"ikona-{n + 1}.webp", quality=92, method=6)
