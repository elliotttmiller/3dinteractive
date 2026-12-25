#!/usr/bin/env python3
"""Render the room card images from the app's own 3D scenes.

Usage: npm run build && npm run preview, then
  python scripts/capture-room-previews.py [http://localhost:4173]
Needs Playwright (Chromium) and Pillow.
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[1] / "public/assets/rooms"
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173"
# layout id -> (deep link prefix, room keys)
ROOMS = {
    "residence": ("residences/58", ["living", "suite", "dining", "terrace"]),
    "penthouse": ("penthouse/92", ["lounge", "suite", "pool", "terrace"]),
    "arrival": ("arrival/1", ["court", "lobby", "garden-room"]),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for layout, (prefix, keys) in ROOMS.items():
            for key in keys:
                page = browser.new_page(viewport={"width": 960, "height": 600})
                page.goto(f"{BASE}/?quality=high#/{prefix}/room/{key}")
                page.add_style_tag(content=".canopy > :not(.stage){visibility:hidden!important}")
                page.wait_for_timeout(9000)
                shot = Image.open(io.BytesIO(page.screenshot(timeout=90000))).convert("RGB")
                shot.resize((640, 400), Image.LANCZOS).save(OUT / f"{layout}-{key}.webp", quality=82)
                print(layout, key, flush=True)
                page.close()
        browser.close()


if __name__ == "__main__":
    main()
