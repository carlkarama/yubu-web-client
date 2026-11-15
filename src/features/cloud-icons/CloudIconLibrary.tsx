import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Modal } from '../../shared/ui/Modal';
import { loadCloudCatalog, searchCloudIcons, type CloudIcon } from './cloudCatalog';
import { readCloudPreferences, saveCloudPreferences } from './cloudPreferences';
import './cloudIcons.css';
export function CloudIconLibrary({
  onClose,
  onInsert,
}: {
  onClose: () => void;
  onInsert: (icon: CloudIcon) => Promise<void>;
}) {
  const [icons, setIcons] = useState<CloudIcon[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState('');
  const [edition, setEdition] = useState('');
  const [collection, setCollection] = useState('');
  const [visible, setVisible] = useState(48);
  const [preferences, setPreferences] = useState(readCloudPreferences);
  const [sessionOnly, setSessionOnly] = useState(false);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    loadCloudCatalog()
      .then((data) => {
        if (!cancelled) {
          setIcons(data);
          setLoadError('');
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError('Cloud icons could not load. Reconnect and retry.');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);
  const categories = [
    ...new Set(
      (icons || []).filter((i) => !provider || i.provider === provider).map((i) => i.category),
    ),
  ].sort();
  const matches = searchCloudIcons(icons || [], query, provider, category, edition).filter(
    (i) =>
      !collection ||
      (collection === 'favorites' ? preferences.favorites : preferences.recent).includes(i.id),
  );
  const results =
    collection === 'recent'
      ? [...matches].sort(
          (a, b) => preferences.recent.indexOf(a.id) - preferences.recent.indexOf(b.id),
        )
      : matches;
  const updatePreferences = (value: typeof preferences) => {
    setPreferences(value);
    setSessionOnly(!saveCloudPreferences(value));
  };
  const insert = async (icon: CloudIcon) => {
    if (pending) return;
    setPending(icon.id);
    setError('');
    try {
      await onInsert(icon);
      updatePreferences({
        ...preferences,
        recent: [icon.id, ...preferences.recent.filter((id) => id !== icon.id)].slice(0, 20),
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add this icon. Try again.');
    } finally {
      setPending('');
    }
  };
  const reset = () => {
    setQuery('');
    setProvider('');
    setCategory('');
    setEdition('');
    setCollection('');
    setVisible(48);
  };
  return (
    <Modal
      title="Cloud icons"
      className="cloud-library"
      onClose={() => {
        if (!pending) onClose();
      }}
    >
      <p className="muted cloud-intro">
        AWS and Google Cloud architecture icons. Choose an icon to add it to your canvas.
      </p>
      {loadError ? (
        <p role="alert">
          {loadError}{' '}
          <button
            className="text-button"
            onClick={() => {
              setLoadError('');
              setAttempt((a) => a + 1);
            }}
          >
            Retry loading icons
          </button>
        </p>
      ) : !icons ? (
        <p role="status">Loading cloud icons…</p>
      ) : (
        <>
          <div className="cloud-filters">
            <label className="cloud-search">
              Search icons
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(48);
                }}
                placeholder="EC2, S3, Cloud Run, database…"
              />
            </label>
            <label>
              Provider
              <select
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value);
                  setCategory('');
                  setVisible(48);
                }}
              >
                <option value="">All providers</option>
                <option>AWS</option>
                <option>Google Cloud</option>
              </select>
            </label>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setVisible(48);
                }}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Edition
              <select
                value={edition}
                onChange={(e) => {
                  setEdition(e.target.value);
                  setVisible(48);
                }}
              >
                <option value="">All editions</option>
                <option value="current">Current</option>
                <option value="legacy">Legacy console</option>
              </select>
            </label>
            <label>
              Collection
              <select
                value={collection}
                onChange={(e) => {
                  setCollection(e.target.value);
                  setVisible(48);
                }}
              >
                <option value="">All icons</option>
                <option value="favorites">Favorites</option>
                <option value="recent">Recent</option>
              </select>
            </label>
          </div>
          <div className="cloud-result-summary">
            <p role="status">
              {results.length} {results.length === 1 ? 'icon' : 'icons'}
              {results.length > visible ? ` · showing ${visible}` : ''}
            </p>
            <button className="text-button" onClick={reset}>
              Clear filters
            </button>
            <button
              className="text-button"
              onClick={() => updatePreferences({ favorites: [], recent: [] })}
            >
              Clear favorites and recent
            </button>
            {sessionOnly && <small>Preferences apply this session.</small>}
          </div>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          {pending && <p role="status">Adding icon…</p>}
          <div className="cloud-results" aria-busy={!!pending}>
            {!results.length ? (
              <p className="cloud-empty">
                No icons here yet. Try another search or clear the filters.
              </p>
            ) : (
              <div className="cloud-grid">
                {results.slice(0, visible).map((icon) => (
                  <article className="cloud-card" key={icon.id}>
                    <button
                      className="cloud-insert"
                      disabled={!!pending}
                      aria-label={`Insert ${icon.provider} ${icon.name}${icon.legacy ? ' legacy console' : ''}`}
                      title={`${icon.provider} · ${icon.name} · ${icon.edition}`}
                      onClick={() => void insert(icon)}
                    >
                      <img src={icon.image} alt="" />
                      <strong>{icon.name}</strong>
                      <small>
                        {icon.provider} ·{' '}
                        {icon.legacy
                          ? 'Legacy console'
                          : icon.edition === '2026-07-31'
                            ? 'July 2026'
                            : 'Current'}
                      </small>
                    </button>
                    <button
                      className="cloud-favorite"
                      disabled={!!pending}
                      aria-label={`Favorite ${icon.provider} ${icon.name}${icon.legacy ? ' legacy console' : ''}`}
                      aria-pressed={preferences.favorites.includes(icon.id)}
                      onClick={() => {
                        if (
                          !preferences.favorites.includes(icon.id) &&
                          preferences.favorites.length >= 100
                        ) {
                          setError('You can keep up to 100 favorite icons. Remove one first.');
                          return;
                        }
                        updatePreferences({
                          ...preferences,
                          favorites: preferences.favorites.includes(icon.id)
                            ? preferences.favorites.filter((id) => id !== icon.id)
                            : [...preferences.favorites, icon.id],
                        });
                      }}
                    >
                      <Star
                        size={15}
                        fill={preferences.favorites.includes(icon.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </article>
                ))}
              </div>
            )}
            {results.length > visible && (
              <button
                className="button secondary cloud-more"
                onClick={() => setVisible((n) => n + 48)}
              >
                Show more icons
              </button>
            )}
          </div>
          <p className="cloud-footnote">
            Original provider artwork; legacy editions are labeled. Icons are saved inside your
            board and backups.{' '}
            <a href="/CLOUD_ICON_NOTICES.txt" target="_blank" rel="noreferrer">
              Sources and notices
            </a>
          </p>
        </>
      )}
    </Modal>
  );
}
