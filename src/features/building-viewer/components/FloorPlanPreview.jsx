export default function FloorPlanPreview({ floor }) {
  return (
    <figure className="plan-preview">
      <div className="plan-artboard">
        <img
          key={floor.planAsset}
          src={`/assets/floor-plans/rendered/${floor.planAsset}`}
          alt={`Architectural floor plan for ${floor.label.toLowerCase()}`}
          loading="lazy"
        />
      </div>
      <figcaption>
        <span>Plan preview <span className="footer-separator">·</span> {floor.units.length} sample homes</span>
        <span className="zoom-hint">Scroll to inspect</span>
      </figcaption>
    </figure>
  );
}
