import { Modal } from '../../../shared/ui/Modal';
import { shapePresets, presetElement } from '../shapePresets';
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
  return (
    <Modal title="Shapes and symbols" onClose={onClose}>
      <p className="muted">Editable pieces for diagrams and visual stories.</p>
      <div className="shape-library-grid">
        {shapePresets.map((p) => {
          const element = presetElement(p.id);
          return (
            <button key={p.id} className="shape-preset" onClick={() => onInsert(element)}>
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
