import { useState } from 'react';

export default function FloorPlanPreview({ floor }) {
  const [failedAsset, setFailedAsset] = useState(null);
  return (
    <figure className="plan-preview">
      <div className="plan-artboard">
        {failedAsset === floor.planAsset ? <p className="plan-missing" role="status">This plan file is damaged in the repository and needs to be restored from its source.</p> : <img
          key={floor.planAsset}
          src={`${import.meta.env.BASE_URL}assets/floor-plans/rendered/${floor.planAsset}`}
          alt={`Architectural floor plan for ${floor.label.toLowerCase()}`}
          onError={() => setFailedAsset(floor.planAsset)}
        />}
      </div>
      <figcaption>
        <span>Plan preview <span className="footer-separator">·</span> {floor.units.length} sample homes</span>
      </figcaption>
    </figure>
  );
}
