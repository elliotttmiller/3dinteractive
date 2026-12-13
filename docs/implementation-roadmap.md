# Prototype implementation sequence

1. Establish the responsive app shell and replaceable building data contract. **Complete.**
2. Load and orbit the sample exterior GLB with bounded camera controls and a selected-floor marker. **Complete.**
3. Generate floor-plan SVG previews from the original DXF set and bind each preview to its level record. **Complete.**
4. Implement floor-to-unit selection on the plan itself, with clear selected, hover, and unavailable states. Keep the list as an accessible alternative. **Next.**
5. Add one representative furnished apartment interior and a real room-view experience. The source GLB is exterior massing only; room views must use a matched authored scene or clearly labeled illustrative imagery, never imply model accuracy they do not have.
6. Add top-level experience modes (residences, penthouse, arrival) only when sample content exists for each. Add orbit panorama, room thumbnails, floor navigation, and time-of-day control as distinct, testable capabilities.
7. Profile on mid-range mobile hardware, tune model/texture budgets, and add graceful fallbacks for unsupported WebGL or missing assets.
8. Replace the sample record with real building data only after plans, elevations, verified unit relationships, and asset rights are supplied.

The target interactions and the boundary between observed reference behavior and this prototype are recorded in [reference review](reference-review.md).

The current foundation completes steps 1–3. It deliberately does not simulate room tours or booking behavior before those assets and integrations exist.
