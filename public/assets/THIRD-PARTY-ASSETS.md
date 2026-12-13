# Third-party asset register

Retrieved 2026-12-12 for the 3D Interactive apartment viewer prototype.

## Original Canopy House concept demo

Added 2026-12-13. The app uses no Omnya Lab source code, logos, trademarks, tower renders, or interior imagery.

- Tower massing, floor bands, podium, site trees, and room scenes are generated at runtime from original Three.js geometry in `src/features/building-viewer/components/CanopyScene.jsx`.
- Conceptual floor-plan drawing and destination markers are authored as original SVG/HTML/CSS in `src/features/building-viewer/components/CanopyPanels.jsx`.
- The 92-level count, 336 m height, five collection ranges, room/home labels, and all spatial and sales-like content are illustrative reference-demo values in `src/features/buildings/data/canopyHouse.js`; they are not verified property facts or availability.
- No third-party tower or interior asset files are imported. No font binaries are bundled.
- The room scenes are stylized procedural 3D concepts and do not depict a constructed residence.
- Daylight/evening controls change Three.js scene colors and light intensity. The room view is navigable by drag/swipe; its angle display follows the orbit control.
- The viewing CTA opens an in-app disclosure only; it does not submit a real request.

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
