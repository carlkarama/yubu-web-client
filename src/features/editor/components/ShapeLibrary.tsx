import { Modal } from '../../../shared/ui/Modal';
import { useState } from 'react';
import { shapePresets, presetElement, presetCategories } from '../shapePresets';
import { ElementArtwork } from './SceneArtwork';
import { useAppearance } from '../../appearance/useAppearance';
import type { BoardElement } from '../../documents/domain/document';
export function ShapeLibrary({
  onClose,
  onInsert,
}: {
  onClose: () => void;
  onInsert: (element: BoardElement) => void;
}) {
  const { resolved } = useAppearance();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const matches = shapePresets.filter(
    (p) =>
      (category === 'All' || p.category === category) &&
      `${p.name} ${p.keywords ?? ''} ${p.emoji ?? ''}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Modal title="Shapes and symbols" onClose={onClose}>
      <p className="muted">Editable pieces for diagrams and visual stories.</p>
      <div className="symbol-library-filters">
        <label>
          Search
          <input
            type="search"
            aria-label="Search shapes and symbols"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try calendar, flag, timeline…"
          />
        </label>
        <label>
          Category
          <select
            aria-label="Symbol category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {presetCategories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted" role="status">
        {matches.length} results
      </p>
      {category === 'Emojis' && (
        <p className="muted">
          Emojis are editable text. Their appearance depends on your device’s emoji font.
        </p>
      )}
      {category === 'Shapes' && (
        <p className="muted">
          Slider tracks and grids are static diagram pieces you can resize and style.
        </p>
      )}
      {matches.length === 0 && <p>No matches. Try another search or category.</p>}
      <div className="shape-library-grid">
        {matches.map((p) => {
          const element = presetElement(p.id);
          return (
            <button
              key={p.id}
              className="shape-preset"
              aria-label={p.name}
              onClick={() => onInsert(element)}
            >
              <svg
                viewBox={`-12 -12 ${element.width + 24} ${element.height + 24}`}
                aria-hidden="true"
              >
                <ElementArtwork element={element} assetUrls={{}} appearance={resolved} />
              </svg>
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
