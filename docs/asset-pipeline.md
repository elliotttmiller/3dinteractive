# Prototype asset pipeline

## Source set

The prototype uses Innerscene's generic four-storey walk-up apartment block: one exterior massing GLB, four level-plan DXFs, and one stair section DXF. The source pages identify the assets as CC0. The model is exterior-only; apartment interiors are not part of this package.

## Repository layout

```text
public/assets/
  models/                       Web runtime GLB
  floor-plans/source/           Original DXF files
  floor-plans/rendered/         Derived SVG files used by the viewer
  THIRD-PARTY-ASSETS.md         Source URLs, license, and file hashes
```

## Regenerating floor plan previews

Install Python 3.10+ and the pinned dependency, then run:

```bash
python -m pip install -r requirements-assets.txt
python scripts/convert-floorplans.py
```

The converter reads each source DXF and writes an SVG with the same basename. Do not edit a rendered SVG by hand; make source changes in CAD and regenerate it.

## Model facts

- GLB: 366,488 bytes; 5 named meshes/materials; 5 textures.
- The sample massing model includes doors, exterior walls, glazing, roof membrane, slab edges, and parapet copings.
- It does not contain apartment interiors. Interior tour assets must be built as a separately versioned scene.
- The source describes a nominal 20 × 14 m plan footprint. The delivered model bounds are approximately 20.36 × 14.36 × 13.21 m.

## Provenance and review

See `public/assets/THIRD-PARTY-ASSETS.md`. Keep source URLs, license evidence, retrieval date, and SHA-256 checksums with imported assets. Review those records before replacing or redistributing any third-party files.
