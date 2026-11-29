import { cachedRasterDataUrl } from '../documents/storage/rasterBytes';
import { CloudIconLibrary } from '../cloud-icons/CloudIconLibrary';
import { insertCloudIcon } from '../cloud-icons/insertCloudIcon';
import { AppearanceControl } from '../appearance/AppearanceControl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Undo2,
  Redo2,
  Download,
  MousePointer2,
  Hand,
  Square,
  Circle,
  Diamond,
  StickyNote,
  Type,
  Pencil,
  Eraser,
  ImagePlus,
  MoveUpRight,
  Check,
  PanelRightClose,
  PanelRightOpen,
  TriangleAlert,
  HelpCircle,
  LayoutTemplate,
  Shapes,
  Cloud,
  Copy,
  Save,
} from 'lucide-react';
import { ShapeLibrary } from './components/ShapeLibrary';
import { TemplateGallery } from '../templates/TemplateGallery';
import { insertTemplate } from '../templates/insertTemplate';
import { sceneBounds, wrapText, type Point } from './sceneCommands';
import type { BoardFile } from '../documents/domain/document';
import { readRaster } from '../documents/storage/rasterAssets';
import { useBoardSession } from './hooks/useBoardSession';
import { CanvasSurface, type Tool } from './components/CanvasSurface';
import { PropertiesPanel } from './components/PropertiesPanel';
import { duplicateSelection, moveSelection, removeSelection } from './sceneCommands';
import { Modal } from '../../shared/ui/Modal';
const tools = [
  { id: 'select', icon: MousePointer2, name: 'Select', key: 'V' },
  { id: 'hand', icon: Hand, name: 'Pan', key: 'H' },
  { id: 'rectangle', icon: Square, name: 'Rectangle', key: 'R' },
  { id: 'ellipse', icon: Circle, name: 'Ellipse', key: 'O' },
  { id: 'diamond', icon: Diamond, name: 'Diamond', key: 'D' },
  { id: 'connector', icon: MoveUpRight, name: 'Connector', key: 'C' },
  { id: 'note', icon: StickyNote, name: 'Sticky note', key: 'N' },
  { id: 'text', icon: Type, name: 'Text', key: 'T' },
  { id: 'pen', icon: Pencil, name: 'Pen', key: 'P' },
  { id: 'eraser', icon: Eraser, name: 'Erase stroke', key: 'E' },
] as const;
export function BoardEditor({
  file,
  onHome,
  onExport,
  onBackup,
  onDiagnostics,
  onCreateTemplate,
  temporary = false,
}: {
  file: BoardFile;
  onHome: () => void;
  onExport: (file: BoardFile, selected: string[]) => void;
  onBackup: (file: BoardFile) => Promise<void>;
  onDiagnostics: () => void;
  onCreateTemplate: (file: BoardFile) => Promise<void>;
  temporary?: boolean;
}) {
  const session = useBoardSession(file, temporary);
  const [tool, setTool] = useState<Tool>('select');
  const [selected, setSelected] = useState<string[]>([]);
  const [panel, setPanel] = useState(true);
  const [help, setHelp] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [shapesOpen, setShapesOpen] = useState(false);
  const [cloudIconsOpen, setCloudIconsOpen] = useState(false);
  const center = useRef<Point>({ x: 500, y: 350 });
  const onViewportCenter = useCallback((point: Point) => {
    center.current = point;
  }, []);
  const [message, setMessage] = useState('');
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>({});
  const textRef = useRef<HTMLTextAreaElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const cloudButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const urls = Object.fromEntries(
      session.assets.map((a) => [a.id, cachedRasterDataUrl(a.blob) ?? URL.createObjectURL(a.blob)]),
    );
    setAssetUrls(urls);
    return () =>
      Object.values(urls)
        .filter((url) => url.startsWith('blob:'))
        .forEach(URL.revokeObjectURL);
  }, [session.assets]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 4500);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        (e.target instanceof HTMLElement &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) ||
            e.target.isContentEditable)) ||
        document.querySelector('dialog[open]')
      )
        return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void session.flush();
        return;
      }
      if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setSelected(session.scene.elements.map((e) => e.id));
        return;
      }
      if (session.readOnly) return;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) session.redo();
        else session.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const next = duplicateSelection(session.scene, selected);
        session.commit(next.scene);
        setSelected(next.ids);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        session.commit(removeSelection(session.scene, selected));
        setSelected([]);
        return;
      }
      if (e.key.startsWith('Arrow') && selected.length) {
        e.preventDefault();
        const n = e.shiftKey ? 10 : 1;
        session.commit(
          moveSelection(
            session.scene,
            selected,
            e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0,
            e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0,
          ),
        );
        return;
      }
      if (!mod && !e.altKey) {
        const next = tools.find((t) => t.key.toLowerCase() === e.key.toLowerCase());
        if (next) setTool(next.id);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [session, selected]);
  const addImage = async (file: File) => {
    try {
      const asset = await readRaster(file);
      const width = Math.min(400, asset.pixelWidth);
      const el = {
        id: crypto.randomUUID(),
        kind: 'image' as const,
        x: 220,
        y: 170,
        width,
        height: (width * asset.pixelHeight) / asset.pixelWidth,
        rotation: 0,
        zIndex: Date.now(),
        parentFrameId: null,
        assetId: asset.id,
        altText: file.name,
      };
      session.addImage(asset, { ...session.scene, elements: [...session.scene.elements, el] });
      setSelected([el.id]);
      setMessage('Image added.');
    } catch (e) {
      session.setError(e instanceof Error ? e.message : 'Could not add image');
    }
  };
  const backup = async () => {
    try {
      await onBackup(session.file());
      setMessage('Project download started (.ybx). Keep it somewhere safe.');
    } catch (e) {
      session.setError(e instanceof Error ? e.message : 'Could not save project file');
    }
  };
  const home = async () => {
    const saved = await session.flush();
    if (
      saved ||
      confirm(
        'Some changes are not saved. Download a backup before leaving. Leave this board anyway?',
      )
    )
      onHome();
  };
  return (
    <main className={`editor-page ${panel ? '' : 'panel-hidden'}`}>
      <header className="editor-header">
        <div className="editor-heading">
          <button
            className="icon-button home-back"
            aria-label="Back to documents"
            onClick={() => void home()}
          >
            <ArrowLeft size={19} />
          </button>
          <a
            className="brand-mark"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              void home();
            }}
            aria-label="Yubu home"
          >
            <span aria-hidden="true">
              y<span>•</span>
            </span>
          </a>
          <i />
          <input
            className="board-title"
            key={session.name}
            aria-label="Board name"
            defaultValue={session.name}
            disabled={session.readOnly}
            onBlur={(e) => {
              if (!session.rename(e.target.value)) e.target.value = session.name;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          <span className={`save-status ${session.error ? 'failed' : ''}`} role="status">
            {session.error ? <TriangleAlert size={13} /> : <Check size={13} />} {session.status}
          </span>
        </div>
        <div className="header-actions">
          <AppearanceControl />
          <div className="history-buttons">
            <button
              className="icon-button"
              aria-label="Duplicate elements"
              title="Duplicate selected elements (Ctrl/⌘ + D)"
              disabled={
                session.readOnly || !session.scene.elements.some((e) => selected.includes(e.id))
              }
              onClick={() => {
                session.endTyping();
                const next = duplicateSelection(session.scene, selected);
                if (session.commit(next.scene)) {
                  setSelected(next.ids);
                  setTool('select');
                }
              }}
            >
              <Copy size={18} />
            </button>
            <button
              className="icon-button"
              aria-label="Undo"
              disabled={!session.canUndo || session.readOnly}
              onClick={session.undo}
            >
              <Undo2 size={18} />
            </button>
            <button
              className="icon-button"
              aria-label="Redo"
              disabled={!session.canRedo || session.readOnly}
              onClick={session.redo}
            >
              <Redo2 size={18} />
            </button>
          </div>
          <button className="icon-button" aria-label="Keyboard help" onClick={() => setHelp(true)}>
            <HelpCircle size={18} />
          </button>
          <button
            className="button secondary"
            title="Download an editable .ybx project with images"
            onClick={() => void backup()}
          >
            <Save size={15} />
            Save project
          </button>
          <button className="button primary" onClick={() => onExport(session.file(), selected)}>
            <Download size={15} />
            Export
            <ChevronDown size={14} />
          </button>
          <button
            className="icon-button panel-toggle"
            aria-label={panel ? 'Hide properties' : 'Show properties'}
            onClick={() => setPanel(!panel)}
          >
            {panel ? <PanelRightClose size={19} /> : <PanelRightOpen size={19} />}
          </button>
        </div>
      </header>
      {session.error && (
        <div className="save-error" role="alert">
          <TriangleAlert size={18} />
          <span>{session.error}</span>
          <button onClick={() => void backup()}>Download backup</button>
          {session.readOnly ? (
            <button
              onClick={() => {
                if (confirm('Reload the saved version? Download your current changes first.'))
                  void session.reload().catch((e) => session.setError(e.message));
              }}
            >
              Reload saved version
            </button>
          ) : (
            <button onClick={session.retry}>Retry save</button>
          )}
        </div>
      )}
      <div className="narrow-warning">
        For the full editor, use a wider window (at least 1024 pixels). Your boards and exports are
        available here.
      </div>
      <div className="editor-body">
        <nav className="tool-rail" aria-label="Drawing tools">
          <button
            ref={cloudButton}
            title="Cloud icons"
            aria-label="Cloud icons"
            disabled={session.readOnly}
            onClick={() => setCloudIconsOpen(true)}
          >
            <Cloud size={19} />
          </button>
          {tools.map((t, i) => (
            <button
              key={t.id}
              className={`${tool === t.id ? 'active' : ''} ${i === 2 || i === 6 ? 'tool-divider' : ''}`}
              title={`${t.name} (${t.key})`}
              aria-label={t.name}
              aria-pressed={tool === t.id}
              disabled={session.readOnly && t.id !== 'hand' && t.id !== 'select'}
              onClick={() => setTool(t.id)}
            >
              <t.icon size={20} strokeWidth={1.7} />
            </button>
          ))}
          <button
            title="Add image"
            aria-label="Add image"
            disabled={session.readOnly}
            onClick={() => imageInput.current?.click()}
          >
            <ImagePlus size={20} />
          </button>
          <input
            ref={imageInput}
            type="file"
            hidden
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void addImage(file);
            }}
          />
          <button title="Templates" aria-label="Templates" onClick={() => setTemplatesOpen(true)}>
            <LayoutTemplate size={20} />
          </button>
          <button
            title="Shapes and symbols"
            aria-label="Shapes and symbols"
            disabled={session.readOnly}
            onClick={() => setShapesOpen(true)}
          >
            <Shapes size={20} />
          </button>
          <div className="rail-bottom">
            <span className="avatar">Y</span>
          </div>
        </nav>
        <CanvasSurface
          scene={session.scene}
          selected={selected}
          setSelected={setSelected}
          tool={tool}
          setTool={setTool}
          readOnly={session.readOnly}
          commit={session.commit}
          assetUrls={assetUrls}
          onViewportCenter={onViewportCenter}
          onNoteTextChange={(id, text) => {
            session.commit(
              {
                ...session.scene,
                elements: session.scene.elements.map((element) =>
                  element.id === id && element.kind === 'note'
                    ? {
                        ...element,
                        text,
                        height: Math.max(
                          element.height,
                          wrapText(text, element.width, element.style.fontSize).length *
                            element.style.fontSize *
                            1.4 +
                            20,
                        ),
                      }
                    : element,
                ),
              },
              `note-text:${id}`,
            );
          }}
          onEndNoteTyping={session.endTyping}
          onEdit={() => {
            setPanel(true);
            setTimeout(() => textRef.current?.focus(), 0);
          }}
          onMessage={setMessage}
        />
        {panel && (
          <PropertiesPanel
            scene={session.scene}
            selected={selected}
            setSelected={setSelected}
            commit={session.commit}
            readOnly={session.readOnly}
            endTyping={session.endTyping}
            onMessage={session.setError}
            focusTextRef={textRef}
          />
        )}
      </div>
      {message && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
      {cloudIconsOpen && (
        <CloudIconLibrary
          onClose={() => {
            setCloudIconsOpen(false);
            requestAnimationFrame(() => cloudButton.current?.focus());
          }}
          onInsert={async (icon) => {
            const before = session.file();
            const next = await insertCloudIcon(before, icon, center.current);
            const current = session.file();
            if (
              before.document.scene !== current.document.scene ||
              before.assets !== current.assets ||
              before.document.revision !== current.document.revision ||
              before.document.name !== current.document.name
            )
              throw new Error('The board changed while adding this icon. Try inserting it again.');
            session.commitFile(next.file);
            setSelected([next.element.id]);
            setTool('select');
          }}
        />
      )}
      {shapesOpen && (
        <ShapeLibrary
          onClose={() => setShapesOpen(false)}
          onInsert={(element) => {
            const next = {
              ...element,
              x: center.current.x - element.width / 2,
              y: center.current.y - element.height / 2,
              zIndex: Date.now(),
            };
            if (session.commit({ ...session.scene, elements: [...session.scene.elements, next] })) {
              setSelected([next.id]);
              setTool('select');
            }
            setShapesOpen(false);
          }}
        />
      )}
      {templatesOpen && (
        <TemplateGallery
          onClose={() => setTemplatesOpen(false)}
          onCreate={async (next) => {
            if (temporary) {
              if (
                !confirm(
                  'This temporary board is not saved. Download a backup before leaving. Start a new temporary board anyway?',
                )
              )
                throw new Error(
                  'Your current board is still open. Export it before starting another.',
                );
            } else if (!(await session.flush()))
              throw new Error(
                'Your current changes are not saved. Close this window and retry saving or download a backup first.',
              );
            await onCreateTemplate(next);
          }}
          onInsert={
            session.readOnly
              ? undefined
              : (seed) => {
                  const bounds = sceneBounds(seed.document.scene, 0);
                  const next = insertTemplate(session.file(), seed, {
                    x: center.current.x - bounds.width / 2,
                    y: center.current.y - bounds.height / 2,
                  });
                  session.commitFile(next.file);
                  setSelected(next.ids);
                  setTool('select');
                  setMessage('Template added. Everything is yours to edit.');
                }
          }
        />
      )}
      {help && (
        <Modal title="A few useful shortcuts" onClose={() => setHelp(false)}>
          <button className="button secondary" onClick={onDiagnostics}>
            Download local diagnostics
          </button>
          {session.hasOriginal && (
            <>
              <button
                className="button secondary"
                onClick={() =>
                  void session
                    .originalFile()
                    .then(onBackup)
                    .catch((e) => session.setError(e.message))
                }
              >
                Download original-format backup
              </button>
              <p className="muted">
                Your board before the new shapes were added. Later edits are in your current board.
              </p>
            </>
          )}
          <p className="muted">
            Contains only app/browser version, event counts and timings. No board names, text or
            images.
          </p>
          <div className="shortcut-list">
            {tools.map((t) => (
              <p key={t.id}>
                <span>{t.name}</span>
                <kbd>{t.key}</kbd>
              </p>
            ))}
            <p>
              <span>Undo / redo</span>
              <kbd>⌘ / Ctrl Z · Shift Z</kbd>
            </p>
            <p>
              <span>Duplicate selection</span>
              <kbd>⌘ / Ctrl D</kbd>
            </p>
            <p>
              <span>Move selection</span>
              <kbd>Arrows · Shift for 10px</kbd>
            </p>
            <p>
              <span>Pan / zoom</span>
              <kbd>Space + drag · Ctrl + scroll</kbd>
            </p>
            <p>
              <span>Multiselect / box select</span>
              <kbd>Shift + click · Drag empty space</kbd>
            </p>
          </div>
          <p className="muted">
            Use the design panel to add, connect and position elements with your keyboard. With Pen
            selected and the canvas focused, Enter starts a stroke, arrows draw and Enter finishes.
            With Pan selected, arrows move the camera. Your boards stay in this browser; export a
            backup after important sessions.
          </p>
        </Modal>
      )}
    </main>
  );
}
