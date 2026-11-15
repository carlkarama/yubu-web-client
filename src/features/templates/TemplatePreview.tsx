import { useAppearance } from '../appearance/useAppearance';
import { useMemo, useState } from 'react';
import { Minus, Plus, Maximize } from 'lucide-react';
import { SceneArtwork } from '../editor/components/SceneArtwork';
import { sceneBounds } from '../editor/sceneCommands';
import { instantiateTemplate, type TemplateEntry } from './templateCatalog';

export function TemplatePreview({
  entry,
  interactive = false,
}: {
  entry: TemplateEntry;
  interactive?: boolean;
}) {
  const { resolved } = useAppearance();
  const file = useMemo(() => instantiateTemplate(entry.id), [entry.id]);
  const bounds = useMemo(() => sceneBounds(file.document.scene, 36), [file]);
  const [zoom, setZoom] = useState(1);
  const w = bounds.width / zoom;
  const h = bounds.height / zoom;
  return (
    <div className={`seed-preview ${interactive ? 'seed-preview-detail' : ''}`}>
      <svg
        viewBox={`${bounds.x + (bounds.width - w) / 2} ${bounds.y + (bounds.height - h) / 2} ${w} ${h}`}
        aria-hidden="true"
        focusable="false"
      >
        {file.document.scene.elements.length ? (
          <SceneArtwork scene={file.document.scene} assetUrls={{}} appearance={resolved} />
        ) : (
          <text
            x={bounds.x + bounds.width / 2}
            y={bounds.y + bounds.height / 2}
            textAnchor="middle"
            fill="#626a80"
            fontSize="28"
          >
            Your next idea starts here
          </text>
        )}
      </svg>
      {interactive && (
        <div className="preview-zoom" role="group" aria-label="Template preview zoom">
          <button
            type="button"
            className="icon-button"
            aria-label="Zoom out preview"
            disabled={zoom <= 0.5}
            onClick={() => setZoom((v) => Math.max(0.5, v / 1.4))}
          >
            <Minus size={17} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Zoom in preview"
            disabled={zoom >= 4}
            onClick={() => setZoom((v) => Math.min(4, v * 1.4))}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Fit template preview"
            onClick={() => setZoom(1)}
          >
            <Maximize size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
