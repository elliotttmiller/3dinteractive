# 3D Interactive

An interactive apartment-building viewer prototype. The first sample uses a generic four-storey walk-up building to establish the application architecture and the exterior → floor → plan interaction before real property models are introduced.

## Run locally

Requirements: Node.js 22.12+ and npm.

```bash
npm ci
npm run dev
```

Create a production bundle with `npm run build`; serve the resulting `dist/` directory with a static web server.

## Project structure

```text
src/
  app/                         App composition and page shell
  features/building-viewer/    3D scene and floor-plan presentation
  features/buildings/data/     Normalized sample building record
  shared/styles/               Global design tokens and resets
public/assets/
  models/                      Runtime GLB
  floor-plans/source/          Original DXF files
  floor-plans/rendered/        Generated SVG previews
docs/                          Architecture, asset pipeline, roadmap
scripts/                       Repeatable asset processing
```

## Prototype boundaries

- The selected level is linked to the corresponding floor-plan preview.
- The exterior model is for visual navigation only; it is not a construction model.
- The source model has no unit interiors. Room tours, booking, real inventory, and property integrations are not represented yet.
- Third-party asset provenance and checksums are recorded in [`public/assets/THIRD-PARTY-ASSETS.md`](public/assets/THIRD-PARTY-ASSETS.md).

See [architecture](docs/architecture.md), [asset pipeline](docs/asset-pipeline.md), [reference review](docs/reference-review.md), and [implementation roadmap](docs/implementation-roadmap.md).
