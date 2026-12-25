# Reference review: apartment-building viewer

## Sources examined

- Three supplied screen recordings from 12 December 2026, reviewed across their full durations. They show mobile-screen captures of Omnya Lab demos and social posts; the social app chrome is not part of the viewer design.
- [Omnya Lab homepage](https://www.omnyalab.com/), including its selected-work summaries and stated product proposition.
- [Burj Al Waha demo](https://www.omnyalab.com/demo/burj-al-waha/). In this review session, it remained at “LOADING THE TOWER 0%” after one reload, so its live controls could not be independently operated. The interaction audit below is grounded in the supplied recordings.
- [Alta Selva demo](https://www.omnyalab.com/demo/alta-selva/), inspected live on 2026-12-13. The initial screen showed the three modes, 92 / 336 m / five collection facts, and a grouped floor picker in its accessibility tree. The picker opened after its transition completed. Its hero render was reference evidence only; no third-party artwork was reused.

## What the recordings show

### Recording 1 — Burj Al Waha, residences / penthouse / arrival

- The building exterior is the main navigation surface. A chosen level or property is visibly emphasized while other levels remain legible.
- The top mode switch changes between residences, penthouse, and arrival experiences. A floor selector appears with the relevant mode.
- In residence mode, the experience moves between a high-level exterior view and a cutaway / overhead furnished floor. Numbered hotspots connect locations on the plan to rooms.
- Room detail appears as a floating card with a 180-degree panoramic image, current viewing angle, room name, unit context, and a viewing CTA.
- Penthouse mode presents a furnished roof-level plan, room details, and a floor list. Arrival mode changes the focus to the lobby / entry environment and exposes arrival-specific destinations.
- Visual language: warm dusk lighting, dark translucent overlays, restrained fine typography, small pill controls, large edge-to-edge render, and thin borders. The social-post framing must not be copied into the product UI.

### Recording 2 — Marina residence, homes / rooftop / street

- The homes mode uses a top-down cutaway floor plate with individually numbered apartment markers and a vertical floor selector.
- Selecting a unit opens a property detail card: hero interior image, unit identifier, building and floor, area, aspect/facing, bed count, a prominent contact action, and a row of room-view thumbnails.
- “Walk inside” launches a room panorama; the view-angle indicator changes as the panorama is explored.
- Rooftop and street modes switch the scene and expose destination cards such as rooftop amenities, lobby, pool, and promenade. This is a meaningful scene-mode model, not simply another floor number.
- The compact UI remains on top of the 3D scene. Selected apartment/floor, scene mode, and unit information stay visually related.

### Recording 3 — Alta Selva, residences / penthouse / arrival

- The tall building can be selected by block and floor. Floor groups (forest, garden, canopy, sky villas, penthouses) organize a long level inventory rather than requiring one enormous flat selector.
- A selected building section / floor is highlighted in context, followed by a furnished cutaway plan with numbered room hotspots.
- Hotspots open room-level panoramic cards with angle readout, room label, short descriptive caption, and viewing action.
- Penthouse content has a different floor plate, amenity layout, and room inventory. Arrival mode has its own exterior and lobby destinations.
- The sequence demonstrates progressive disclosure: building → zone/floor → home → room. It avoids exposing the full inventory and every room at once.

## Homepage product context

Omnya Lab presents interactive 3D as a buyer-facing way to explore a proposed project and choose a home from floor plans. Its homepage explicitly calls out choosing a floor and walking through a tower, choosing a block and level in another project, lifting a house roof to enter rooms, and opening a building floor by floor. This confirms that the desired product is a navigable, property-specific sales experience, not just an embedded GLB spin viewer. The production method described on the site begins with project plans or a model; consequently, authoritative plans and linked spatial data should drive selections, with render polish layered on top.

## Evaluation of this starter prototype

The prototype already establishes the clean React / Three.js boundary, a replaceable building record, an orbitable four-storey exterior, floor highlighting, and linked level-plan previews. This is a suitable engineering foundation and the sourced sample assets make it concrete.

It does not yet match the observed experience and should not be presented as a finished sales simulator. The exterior is generic massing; the plan drawings have no live unit hit targets; apartment cards only select a record; there are no interior panoramas, top-level modes, amenities, booking/contact workflow, or continuous camera transitions. The current independent right-hand information panel is a sensible early desktop layout but is unlike the reference’s scene-first overlay approach on mobile.

## Product interaction contract for the next iteration

1. **Building view:** show the whole building, clear model status, orientation, and selectable floor / zone controls. A selected level gets a persistent highlight and an accessible text label.
2. **Floor view:** transition to a legible cutaway or top-down plan; focus and select a unit with both pointer/touch targets and a list fallback.
3. **Unit view:** show verified unit metadata (availability, area, exposure, beds, floor) and room destinations, with each fact tied to the building data record.
4. **Room view:** use an actual panoramic or navigable room asset; provide a visible way back to unit, floor, and building context. Show a stable room title and viewing controls.
5. **Scene modes:** treat residences, penthouse, rooftop/amenities, and arrival as separate authored scene/route states, introduced only when their geometry and content exist.
6. **Mobile first:** prioritize the model/cutaway canvas and keep controls thumb-reachable; use compact bottom sheets or overlays for details. Preserve keyboard access and semantic controls.

Use real project data as the authority for geometry, level IDs, unit IDs, dimensions, facing, availability, and room links. Keep aesthetic render output, marketing imagery, and actual model geometry distinct in metadata and in the UI. Never infer a precise selection from an approximate mesh or AI-generated image.

## Prototype acceptance boundary

For the current generic sample, demonstrate reliable exterior orbit, selection of all four floors, correct matching of each floor plan, and clear sample-only disclosure. Do not claim code compliance, measured accuracy, real availability, interior walkability, or equivalence to Omnya Lab’s property-specific demos. The production behavior above is a target, not a claim about features already implemented.

## Canopy House demo implementation

The new demo uses the reference sequence and five named level collections while maintaining an original identity. Its tower and room geometry and conceptual plans are authored in-repository. The tower dimensions, floor data, home names, room records, layouts, and room scenes are marked illustrative. The viewing CTA stays in-app and does not imply a real booking. The generic Cedar Court / CC0 apartment prototype remains available as a separate experience.

## 2026-12-24 revision

The 13 December build never rendered its 3D scene (`ReferenceError: night is not defined`), although `npm run build` passed. The viewer layer was rebuilt. The live Alta Selva page could not be reached in this revision, so the recording and inspection notes above remain the reference evidence.
