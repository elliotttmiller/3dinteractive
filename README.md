# 3D Interactive

A responsive, scene-first residential building viewer. The default experience is **Canopy House**, an original illustrative 92-level tower demo with interactive collection and floor selection, a 3D furnished cutaway (or 2D plan) with numbered rooms, and walk-around room views built from the same layout data. A separate generic four-storey apartment prototype remains available from the top navigation.

## Run locally

Requirements: Node.js 22.12+ and npm.

```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Deploy (GitHub Pages)

The site is the built `dist/` folder on the `gh-pages` branch. To publish an update:

```bash
npm run build && touch dist/.nojekyll
cd dist && git init -q -b gh-pages && git add -A && git commit -qm "Deploy" && git push -f https://github.com/elliotttmiller/3dinteractive gh-pages && rm -rf .git
```

## Project structure

```text
src/
  app/                         App shell, WebGL fallback and error boundary
  domain/                      Typed tower, collection, floor, room and layout records
  state/                       Viewer store (zustand) and hash deep links
  scene/                       3D renderer: tower, units, landscape, atmosphere, camera, effects
  ui/                          Panels and viewer controls
  features/building-viewer/    The separate four-storey sample viewer
  features/buildings/data/     The sample viewer's records
  shared/styles/               Global design tokens and resets
public/assets/
  models/                      Licensed sample apartment GLB
  floor-plans/source/          Original sample CAD plans
  floor-plans/rendered/        Generated SVG previews
  rooms/                       Room card images captured from the app scenes
docs/                          Architecture, assets, reference review, roadmap
scripts/                       Repeatable asset processing
```

## Viewer features

- Physically based rendering with a time-of-day sky, image-based lighting, soft shadows, ambient occlusion and bloom.
- Instanced tower and forest geometry and merged room geometry. Frames are drawn only when something changes.
- High detail and battery saver modes (`?quality=high` or `?quality=low`).
- Shareable links for every view, for example `#/residences/58/room/living`, with working browser back.

## Known issue

The four-storey sample's GLB and level plans are damaged in the repository. The sample shows a labelled stand-in until they are restored; see the [asset register](public/assets/THIRD-PARTY-ASSETS.md).

## Prototype boundaries

- Canopy House's 92 levels, 336 m height, five collection ranges, home labels, layouts, and room descriptions are illustrative demo content, not verified property facts.
- Its tower and room scenes and floor-plan artwork are original procedural geometry and data-driven plans, not licensed tower renders or measured architecture.
- The viewing CTA opens a local prototype notice. It does not send or store a booking request.
- The secondary Cedar Court experience uses the generic four-storey exterior model and sample floor plans. It is separate from Canopy House and is not a 92-level tower or an interior model.
- Third-party asset sources, license terms, modifications, and checksums are recorded in [`public/assets/THIRD-PARTY-ASSETS.md`](public/assets/THIRD-PARTY-ASSETS.md).

See [architecture](docs/architecture.md), [asset pipeline](docs/asset-pipeline.md), [reference review](docs/reference-review.md), and [implementation roadmap](docs/implementation-roadmap.md).
