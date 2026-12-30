import { CmsImageField } from "../../components/CmsImageField.jsx";
import React from "react";
import { gallerySources } from "../../../../shared/content.js";
function VariantGalleryEditor({
  v,
  onChange
}) {
  const sources = v.imageSources || gallerySources(v.images);
  return <div className="variant-gallery-editor">
    <div>
      <strong>Product Gallery</strong>
      <p className="muted">Choose a front image, and optionally side and detail images, for this exact SKU.</p>
    </div>
    <div className="cms-media-grid">
      {['Front View', 'Side View', 'Material & Detail'].map((l, i) => <CmsImageField
        key={i}
        label={l}
        value={sources[i]}
        onChange={value => {
        let next = [...sources];
        next[i] = value;
        onChange({
          ...v,
          imageSources: next
        });
      }}
      />)}
    </div>
  </div>;
}
export { VariantGalleryEditor };
