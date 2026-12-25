# Third-party asset register

Retrieved 2026-12-12 for the 3D Interactive apartment viewer prototype.

## Original Canopy House concept demo

Added 2026-12-13, rebuilt 2026-12-24. No Omnya Lab source code, logos, trademarks, renders, or imagery are used. No third-party models, textures, or fonts are imported.

- Tower, forest, unit cutaways, room views and furniture are original Three.js geometry in `src/features/building-viewer/scene/`.
- Plans come from `src/features/buildings/data/layouts.js`.
- Room images are screenshots of those scenes made by `scripts/capture-room-previews.py` (resized to 640×400, WebP quality 82). Original project work.
- The 92 levels, 336 m height, collection ranges, home labels, layouts and descriptions are illustrative demo values, not property facts or availability.
- The viewing button opens an in-app notice only; nothing is sent or stored.

| Repository file | SHA-256 |
|---|---|
| `rooms/arrival-court.webp` | `3d2e78c7f095642bc1f4c050ff721f7019cb63f347f88b335598a0125e9753eb` |
| `rooms/arrival-garden-room.webp` | `0bf5f695ac51f828cbd1f8105e3a603f2c3d6b52308f78c01715b7fa8a177366` |
| `rooms/arrival-lobby.webp` | `d21deea6837960a92a4fc6bb8bd6f2055947023b9daf5a218eff5c02d7b1167f` |
| `rooms/penthouse-lounge.webp` | `f0b5537c2f6e338278628c62a03d4f7dc6d3434712fd3c4bf72a6e70abe7b11d` |
| `rooms/penthouse-pool.webp` | `20b93fac9cd7f7be7fedc9432ee3df29f6f6346eba435be8bd47610385f257e9` |
| `rooms/penthouse-suite.webp` | `542ee1c8f3d7becd9852e1ddee8c4fc86550d86a5c1cefdfe08224aa636f16a1` |
| `rooms/penthouse-terrace.webp` | `3e947f432a7a7f5e1a8192461e58a08fe049490227b27969fdb3315873f7a0bf` |
| `rooms/residence-dining.webp` | `3d7a62fdedbca30147aaa02e7a1c4235d5e1947471012e5cef435b2d9a5ad5f0` |
| `rooms/residence-living.webp` | `1608e5e68a90ab01d47a3f0316f83c2f19b98471d2c3c59f32826c82f416b82c` |
| `rooms/residence-suite.webp` | `94d6dae10604cb2a4882a152b5c53530c0e00af611659718d2d438e7c263fc7e` |
| `rooms/residence-terrace.webp` | `c088bc1179a39ce73cb20b895fb6f19c2a006124088148ec3f0d052d87b86c77` |

## Damaged Innerscene files (found 2026-12-24)

`models/apartment-walkup-4storey.glb`, `floor-plans/source/level-1.dxf` to `level-4.dxf`, and `floor-plans/rendered/level-1.svg` to `level-4.svg` are **unreadable**, and have been since they were first committed. Each contains a decoded tool notice ("truncated output") in place of the middle of the real file, so the data cannot be recovered from Git history. Their hashes do not match the table below. `section-a-a.dxf` matches and is intact.

To restore: download the GLB and level DXFs from the source pages below, confirm the SHA-256 values with `sha256sum`, then run `python scripts/convert-floorplans.py`. The viewer switches from its stand-in massing to the real model automatically.

The stand-in massing is original box geometry in `ApartmentViewer.jsx`; it is not the Innerscene model.

## Innerscene — four-storey walk-up apartment block

Source collection pages:

- [Massing model (GLB)](https://www.innerscene.com/tools/library/3d-parts/4-storey-walk-up-apartment-block-massing-model-bd72f148)
- [Level 1 plan (DXF)](https://www.innerscene.com/tools/library/drawings/4-storey-walk-up-apartment-block-level-1-floor-plan-0ee18c33)
- [Level 2 plan (DXF)](https://www.innerscene.com/tools/library/drawings/4-storey-walk-up-apartment-block-level-2-floor-plan-abea717a)
- [Level 3 plan (DXF)](https://www.innerscene.com/tools/library/drawings/4-storey-walk-up-apartment-block-level-3-floor-plan-4b2ea73c)
- [Level 4 plan (DXF)](https://www.innerscene.com/tools/library/drawings/4-storey-walk-up-apartment-block-level-4-floor-plan-32c742de)
- [Section A–A (DXF)](https://www.innerscene.com/tools/library/drawings/4-storey-walk-up-apartment-block-section-a-a-a71f56bc)

License reported on the source pages: CC0 1.0 Universal. The creator describes the plans/model as generic examples, not construction documents. The 3D massing model does not include interiors.

| Repository file | Source filename | SHA-256 |
|---|---|---|
| `models/apartment-walkup-4storey.glb` | `4-storey-walk-up-apartment-block-massing-model.glb` | `fa0aff63ad0ecd90b8ced14550e2d04f8e9022a64142cea4b695544e5920aa98` |
| `floor-plans/source/level-1.dxf` | `4-storey-walk-up-apartment-block-level-1-floor-plan.dxf` | `05c60b3b92748adf599703db1439d191a30f2d80704f617bb8d812886a607ee3` |
| `floor-plans/source/level-2.dxf` | `4-storey-walk-up-apartment-block-level-2-floor-plan.dxf` | `9ce45b5763d4bd4a65d42769384000f7f822a3674fca428b9b02d63e083d0dcf` |
| `floor-plans/source/level-3.dxf` | `4-storey-walk-up-apartment-block-level-3-floor-plan.dxf` | `c01b694c84a00a7f5334a115ff12b7d9ae024589f3ca81c63301719cce12aaf7` |
| `floor-plans/source/level-4.dxf` | `4-storey-walk-up-apartment-block-level-4-floor-plan.dxf` | `8a671c20b521edc6d9190ab62573373b8b10edf357dc2639cb26a897c893b581` |
| `floor-plans/source/section-a-a.dxf` | `4-storey-walk-up-apartment-block-section-a-a.dxf` | `3a1ca1f8f3cf1814f7bd4d0fb34530775f555b295258067049e526850f240cda` |
