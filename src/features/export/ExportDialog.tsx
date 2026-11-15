import { recordDiagnostic } from '../../shared/lib/localDiagnostics';
import { useState } from 'react';
import { Download, FileJson, Image, Check, ShieldCheck } from 'lucide-react';
import { Modal } from '../../shared/ui/Modal';
import { limits, type BoardFile } from '../documents/domain/document';
import { sceneBounds } from '../editor/sceneCommands';
import { backupBlob, downloadBlob } from './portableBackup';
import { exportScene, visualSvg, visualPng } from './visualExport';
export function ExportDialog({
  file,
  selected,
  onClose,
}: {
  file: BoardFile;
  selected: string[];
  onClose: () => void;
}) {
  const [format, setFormat] = useState<'json' | 'svg' | 'png'>('json');
  const [scope, setScope] = useState('all');
  const [background, setBackground] = useState<'transparent' | 'light' | 'dark'>('transparent');
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const scene = exportScene(file.document.scene, scope === 'selected' ? selected : null);
  const bounds = sceneBounds(scene);
  const pixels = Math.ceil(bounds.width * scale) * Math.ceil(bounds.height * scale);
  const tooLarge =
    pixels > limits.pixels || bounds.width * scale > 32767 || bounds.height * scale > 32767;
  const submit = async () => {
    setBusy(true);
    setError('');
    setDone(false);
    try {
      let blob: Blob;
      if (format === 'json') blob = await backupBlob(file);
      else {
        const svg = await visualSvg(file, scope === 'selected' ? selected : null, background);
        blob = format === 'svg' ? svg.blob : await visualPng(svg, scale);
      }
      downloadBlob(blob, `${file.document.name}.${format === 'json' ? 'yubu.json' : format}`);
      recordDiagnostic(format === 'json' ? 'backup_exported' : 'visual_export_completed');
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed. Your board is unchanged.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title="Take your ideas with you" onClose={onClose}>
      <p className="muted">Make a backup to keep editing, or export an image to share.</p>
      <div className="export-formats">
        {(
          [
            {
              id: 'json',
              name: 'Yubu backup',
              icon: FileJson,
              detail: 'Editable · includes images',
            },
            { id: 'svg', name: 'SVG', icon: Image, detail: 'Crisp at any size' },
            { id: 'png', name: 'PNG', icon: Image, detail: 'Ready to share' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            aria-pressed={format === f.id}
            className={format === f.id ? 'selected' : ''}
            onClick={() => {
              setFormat(f.id);
              setError('');
              setDone(false);
            }}
          >
            <f.icon size={23} />
            <strong>{f.name}</strong>
            <small>{f.detail}</small>
          </button>
        ))}
      </div>
      {format !== 'json' && (
        <label>
          What to export
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="all">Entire board</option>
            <option value="selected" disabled={!selected.length}>
              Selected elements
            </option>
          </select>
        </label>
      )}
      {format === 'png' && (
        <>
          <label>
            Scale
            <input
              type="number"
              min={0.01}
              max={4}
              step={0.1}
              value={scale}
              onChange={(e) =>
                setScale(Math.max(0.01, Math.min(4, Number(e.target.value) || 0.01)))
              }
            />
          </label>
          <p className="muted">
            {Math.ceil(bounds.width * scale)} × {Math.ceil(bounds.height * scale)} pixels ·
            transparent background
          </p>
          {tooLarge && (
            <p className="error-text">
              The image exceeds the 16 megapixel or dimension limit.{' '}
              <button
                className="text-button"
                onClick={() =>
                  setScale(
                    Math.min(
                      Math.sqrt(limits.pixels / (bounds.width * bounds.height)) * 0.99,
                      32000 / bounds.width,
                      32000 / bounds.height,
                    ),
                  )
                }
              >
                Fit within image limit
              </button>
            </p>
          )}
        </>
      )}
      <p className="export-note">
        <ShieldCheck size={17} />
        {format === 'json'
          ? 'Keep this file somewhere safe. Browser storage can be cleared.'
          : 'Images are visual copies. Export a Yubu backup to edit again later.'}
      </p>
      {format !== 'json' && (
        <label>
          Background
          <select
            aria-label="Export background"
            value={background}
            onChange={(e) =>
              setBackground(
                e.target.value === 'dark'
                  ? 'dark'
                  : e.target.value === 'light'
                    ? 'light'
                    : 'transparent',
              )
            }
          >
            <option value="transparent">Transparent</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      )}
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      {done && (
        <p className="export-success" role="status">
          <Check size={15} />
          Download started. Check your downloads folder.
        </p>
      )}
      <div className="modal-actions">
        <button className="button secondary" onClick={onClose}>
          Close
        </button>
        <button
          className="button primary"
          disabled={busy || (format === 'png' && tooLarge)}
          onClick={() => void submit()}
        >
          <Download size={16} />
          {busy ? 'Preparing…' : 'Download'}
        </button>
      </div>
    </Modal>
  );
}
