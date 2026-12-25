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
| `rooms/arrival-court.webp` | `dd4412d4e15efdd047dd96a189eebced3e4c9ab8c8deef4ed889da3d7eaa6376` |
| `rooms/arrival-garden-room.webp` | `9cc78478ccd097a808778d44f0ba4e4f59664192296099c4133373ad1e6075be` |
| `rooms/arrival-lobby.webp` | `16d89d33bb6a919ecbec110f9df95dc07a78fd256ea726f6ddb3fc4b2e48c145` |
| `rooms/penthouse-lounge.webp` | `6da40dd3d0b1f539d8170c3f682212d3695a3406e0f0cc5073cb166af02ec90a` |
| `rooms/penthouse-pool.webp` | `b38f80ac72452f5495d237c4c9e97da68763630e70ff42cff9017d09a928f78f` |
| `rooms/penthouse-suite.webp` | `d7e6b0fc65f7a3d9b7edb50149716dff86b5fc41fcbc93e5988ec37f8f6fe059` |
| `rooms/penthouse-terrace.webp` | `db7bdc2b9af3ce0361074d4cfff10f88b3c65a0ead94164495aee73c43f769ee` |
| `rooms/residence-dining.webp` | `8b64479f797a2ff4bffe00f49a4d29e2bc24a2308a5db2e2f71e32a1625fcf5c` |
| `rooms/residence-living.webp` | `5414f0edbfceb0ad2461023acaade4531361ce51dfc524088df178e7c6cd370d` |
| `rooms/residence-suite.webp` | `2e125db6c9f2a1517b97104d262eecd3a573691a42ba2fb2338b2294e389fef8` |
| `rooms/residence-terrace.webp` | `6ad891d1c0fc33084b17fb4be0876bb90aed1fb042f375f5201098a7511efe52` |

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
