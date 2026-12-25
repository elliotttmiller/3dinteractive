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
# layout id -> (mode button, button that opens its plan)
PLANS = {
    "residence": ("Residences", "Open floor 58"),
    "penthouse": ("Penthouse", "View penthouse plan"),
    "arrival": ("Arrival", "View entry plan"),
}
KEYS = {
    "residence": ["living", "suite", "dining", "terrace"],
    "penthouse": ["lounge", "suite", "pool", "terrace"],
    "arrival": ["court", "lobby", "garden-room"],
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for layout, (mode, open_plan) in PLANS.items():
            page = browser.new_page(viewport={"width": 960, "height": 600})
            page.goto(BASE)
            page.wait_for_timeout(5000)
            page.get_by_role("button", name=mode, exact=True).click()
            page.get_by_role("button", name=open_plan).click()
            page.wait_for_timeout(5000)
            page.locator(".room-row").first.click()
            page.get_by_role("button", name="Explore this room").click()
            page.add_style_tag(content=".canopy > :not(.stage){visibility:hidden!important}")
            for index, key in enumerate(KEYS[layout]):
                page.locator(".thumbs button").nth(index).dispatch_event("click")
                page.wait_for_timeout(3000)
                shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
                shot.resize((640, 400), Image.LANCZOS).save(OUT / f"{layout}-{key}.webp", quality=82)
                print(layout, key)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
