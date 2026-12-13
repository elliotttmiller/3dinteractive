#!/usr/bin/env python3
"""Render the source DXF plan set to web-ready SVG previews."""

from pathlib import Path

import ezdxf
from ezdxf.addons.drawing import Frontend, RenderContext
from ezdxf.addons.drawing.layout import Page, Settings
from ezdxf.addons.drawing.svg import SVGBackend


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "public/assets/floor-plans/source"
OUTPUT_DIR = ROOT / "public/assets/floor-plans/rendered"


def render_plan(source: Path, target: Path) -> None:
    document = ezdxf.readfile(source)
    backend = SVGBackend()
    Frontend(RenderContext(document), backend).draw_layout(document.modelspace())
    svg = backend.get_string(
        Page(420, 297),
        settings=Settings(
            fit_page=True,
            output_layers=True,
            fixed_stroke_width=0.16,
            min_stroke_width=0.08,
        ),
    )
    target.write_text(svg, encoding="utf-8")


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for source in sorted(SOURCE_DIR.glob("*.dxf")):
        target = OUTPUT_DIR / f"{source.stem}.svg"
        render_plan(source, target)
        print(f"Rendered {source.name} -> {target.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
