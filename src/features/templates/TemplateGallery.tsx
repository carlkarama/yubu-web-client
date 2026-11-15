import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import type { BoardFile } from '../documents/domain/document';
import { Modal } from '../../shared/ui/Modal';
import {
  instantiateTemplate,
  searchTemplates,
  templateCatalog,
  verifyTemplate,
  type TemplateEntry,
} from './templateCatalog';
import { TemplatePreview } from './TemplatePreview';
import './templates.css';

export function TemplateGallery({
  onClose,
  onCreate,
  onInsert,
}: {
  onClose: () => void;
  onCreate: (file: BoardFile) => Promise<void>;
  onInsert?: (file: BoardFile) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [detail, setDetail] = useState<TemplateEntry | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<BoardFile | null>(null);
  const locked = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const lastCard = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (detail) heading.current?.focus();
    else if (lastCard.current) {
      if (list.current) {
        list.current.scrollTop = scroll.current;
        list.current
          .querySelector<HTMLButtonElement>(`[data-template="${lastCard.current}"]`)
          ?.focus({ preventScroll: true });
      }
    }
  }, [detail]);
  const show = (entry: TemplateEntry) => {
    scroll.current = list.current?.scrollTop ?? scroll.current;
    lastCard.current = entry.id;
    pending.current = null;
    setName(entry.name);
    setError('');
    setDetail(entry);
  };
  const act = async (insert: boolean) => {
    if (!detail || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const next = instantiateTemplate(detail.id, name);
      await verifyTemplate(next, detail.id);
      // Preserve the operation identity on retry, including an uncertain durable commit.
      if (!pending.current) pending.current = next;
      else pending.current.document.name = next.document.name;
      if (insert && onInsert) {
        onInsert(pending.current);
        onClose();
      } else {
        await onCreate(pending.current);
        onClose();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not use this template. Try again.');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  const results = searchTemplates(query, category);
  const related = detail
    ? templateCatalog
        .filter((t) => t.id !== detail.id && t.tags.some((tag) => detail.tags.includes(tag)))
        .slice(0, 3)
    : [];
  return (
    <Modal
      title="Template library"
      className="template-gallery"
      onClose={() => {
        if (!locked.current) onClose();
      }}
    >
      {detail ? (
        <div className="template-detail">
          <button
            className="text-button"
            disabled={busy}
            onClick={() => {
              setDetail(null);
              setError('');
              pending.current = null;
            }}
          >
            <ArrowLeft size={16} /> Back to templates
          </button>
          <div className="template-detail-layout">
            <section className="template-detail-copy">
              <span className="eyebrow">{detail.category} · Yubu original</span>
              <h3 tabIndex={-1} ref={heading}>
                {detail.name}
              </h3>
              <p>{detail.description}</p>
              <p className="muted">{detail.summary}</p>
              <div className="template-tags">
                {detail.tags.map((tag) => (
                  <button
                    key={tag}
                    disabled={busy}
                    onClick={() => {
                      setQuery(tag);
                      setCategory('All');
                      setDetail(null);
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void act(false);
                }}
              >
                <label>
                  Board name
                  <input
                    value={name}
                    disabled={busy}
                    onChange={(e) => {
                      setName(e.target.value);
                      pending.current = null;
                    }}
                  />
                </label>
                {error && (
                  <p role="alert" className="template-error">
                    {error}
                  </p>
                )}
                <button className="button primary" disabled={busy} type="submit">
                  {busy ? 'Working…' : 'Create new board'} <ArrowUpRight size={16} />
                </button>
                {onInsert && (
                  <button
                    type="button"
                    className="button secondary"
                    disabled={busy || detail.id === 'blank'}
                    onClick={() => void act(true)}
                  >
                    Add to current board
                  </button>
                )}
              </form>
              <small>An editable starting point. Yours to change.</small>
            </section>
            <TemplatePreview key={detail.id} entry={detail} interactive />
          </div>
          {related.length > 0 && (
            <section className="related-templates">
              <h4>Related templates</h4>
              <div>
                {related.map((t) => (
                  <button
                    className="button secondary"
                    disabled={busy}
                    key={t.id}
                    onClick={() => show(t)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <>
          <p className="template-intro">
            A little structure. A lot of possibility. Start with an editable canvas made for the way
            you think.
          </p>
          <div className="gallery-filters">
            <label className="gallery-search">
              <Search size={18} />
              <input
                autoFocus
                aria-label="Search templates"
                placeholder="Search templates, ideas, workflows…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {['All', ...new Set(templateCatalog.map((t) => t.category))].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="muted" role="status">
            {results.length} {results.length === 1 ? 'template' : 'templates'}
          </p>
          <div className="gallery-results" ref={list}>
            {results.length ? (
              <div className="gallery-grid">
                {results.map((t) => (
                  <button
                    className="gallery-card"
                    data-template={t.id}
                    key={t.id}
                    onClick={() => show(t)}
                  >
                    <TemplatePreview entry={t} />
                    <div>
                      <span>{t.category}</span>
                      <strong>{t.name}</strong>
                      <p>{t.description}</p>
                    </div>
                    <span className="card-preview-link">
                      Preview template <ArrowUpRight size={16} />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="gallery-empty">
                <h3>No templates found</h3>
                <p>Try another phrase or start with a blank canvas.</p>
                <button
                  className="button secondary"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                >
                  Clear filters
                </button>
                <button className="text-button" onClick={() => show(templateCatalog[0])}>
                  Preview blank canvas
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
